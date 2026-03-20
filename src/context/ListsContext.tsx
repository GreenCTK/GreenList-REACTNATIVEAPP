import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot,
  query,
  where,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';

export interface ListItem { id: string; text: string; completed: boolean; }
export interface List {
  id: string;
  title: string;
  color: string;
  items: ListItem[];
  date: string;
  category?: string;
  isFavorite?: boolean;
  isDraft?: boolean;
  sharedWith?: string[];
  ownerId: string;
}

interface ListsContextType {
  lists: List[];
  loading: boolean;
  createList: (title: string, color: string, category?: string, initialItemTexts?: string[]) => Promise<string>;
  deleteList: (listId: string) => Promise<void>;
  addItem: (listId: string, itemText: string) => Promise<void>;
  deleteItem: (listId: string, itemId: string) => Promise<void>;
  toggleItem: (listId: string, itemId: string) => Promise<void>;
  toggleFavorite: (listId: string) => Promise<void>;
  shareList: (listId: string, friendIds: string[]) => Promise<void>;
}

const ListsContext = createContext<ListsContextType | undefined>(undefined);

function docToList(docSnap: QueryDocumentSnapshot<DocumentData>): List {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    title: data.title as string,
    color: data.color as string,
    category: data.category as string | undefined,
    isFavorite: (data.isFavorite as boolean) ?? false,
    isDraft: (data.isDraft as boolean) ?? false,
    sharedWith: (data.sharedWith as string[]) ?? [],
    ownerId: data.ownerId as string,
    date: data.date as string,
    items: (data.items as ListItem[]) ?? [],
  };
}

export function ListsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ownedLists, setOwnedLists] = useState<List[]>([]);
  const [sharedLists, setSharedLists] = useState<List[]>([]);
  const [snapReady, setSnapReady] = useState({ owner: false, shared: false });
  const [loading, setLoading] = useState(true);

  const lists = useMemo(() => {
    const byId = new Map<string, List>();
    sharedLists.forEach((l) => byId.set(l.id, l));
    ownedLists.forEach((l) => byId.set(l.id, l));
    return Array.from(byId.values());
  }, [ownedLists, sharedLists]);

  useEffect(() => {
    if (!user) {
      setOwnedLists([]);
      setSharedLists([]);
      setSnapReady({ owner: false, shared: false });
      setLoading(false);
      return;
    }

    setLoading(true);
    setSnapReady({ owner: false, shared: false });

    const qOwned = query(collection(db, 'lists'), where('ownerId', '==', user.uid));
    const qShared = query(collection(db, 'lists'), where('sharedWith', 'array-contains', user.uid));

    const unsubOwned = onSnapshot(qOwned, (snapshot) => {
      setOwnedLists(snapshot.docs.map(docToList));
      setSnapReady((s) => ({ ...s, owner: true }));
    });

    const unsubShared = onSnapshot(qShared, (snapshot) => {
      setSharedLists(snapshot.docs.map(docToList));
      setSnapReady((s) => ({ ...s, shared: true }));
    });

    return () => {
      unsubOwned();
      unsubShared();
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (snapReady.owner && snapReady.shared) {
      setLoading(false);
    }
  }, [user, snapReady.owner, snapReady.shared]);

  const createList = async (title: string, color: string, category?: string, initialItemTexts: string[] = []) => {
    if (!user) throw new Error('You must be signed in to create a list.');
    const items: ListItem[] = initialItemTexts.map((text, index) => ({
      id: `${user.uid}-${Date.now()}-${index}`,
      text,
      completed: false,
    }));
    const created = await addDoc(collection(db, 'lists'), {
      title,
      color,
      category: category ?? null,
      isFavorite: false,
      isDraft: false,
      sharedWith: [],
      ownerId: user.uid,
      date: new Date().toISOString().split('T')[0],
      items,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return created.id;
  };

  const deleteList = async (listId: string) => {
    if (!user) throw new Error('You must be signed in to delete a list.');
    const list = lists.find((l) => l.id === listId);
    if (!list || list.ownerId !== user.uid) {
      throw new Error('Only the list owner can delete this list.');
    }
    await deleteDoc(doc(db, 'lists', listId));
  };

  const canEditListItems = (list: List | undefined) => {
    if (!user || !list) return false;
    if (list.ownerId === user.uid) return true;
    return (list.sharedWith ?? []).includes(user.uid);
  };

  const addItem = async (listId: string, itemText: string) => {
    const list = lists.find((l) => l.id === listId);
    if (!user || !canEditListItems(list)) return;
    const listRef = doc(db, 'lists', listId);
    const newItem: ListItem = {
      id: `${listId}-${Date.now()}`,
      text: itemText,
      completed: false,
    };
    await updateDoc(listRef, {
      items: arrayUnion(newItem),
      updatedAt: serverTimestamp(),
    });
  };

  const deleteItem = async (listId: string, itemId: string) => {
    const list = lists.find((l) => l.id === listId);
    if (!user || !list || !canEditListItems(list)) return;
    const item = list.items.find((i) => i.id === itemId);
    if (!item) return;
    const listRef = doc(db, 'lists', listId);
    await updateDoc(listRef, {
      items: arrayRemove(item),
      updatedAt: serverTimestamp(),
    });
  };

  const toggleItem = async (listId: string, itemId: string) => {
    const list = lists.find((l) => l.id === listId);
    if (!user || !list || !canEditListItems(list)) return;
    const updatedItems = list.items.map((i) =>
      i.id === itemId ? { ...i, completed: !i.completed } : i
    );
    await updateDoc(doc(db, 'lists', listId), {
      items: updatedItems,
      updatedAt: serverTimestamp(),
    });
  };

  const toggleFavorite = async (listId: string) => {
    const list = lists.find((l) => l.id === listId);
    if (!user || !list || list.ownerId !== user.uid) return;
    await updateDoc(doc(db, 'lists', listId), {
      isFavorite: !list.isFavorite,
      updatedAt: serverTimestamp(),
    });
  };

  const shareList = async (listId: string, friendIds: string[]) => {
    const list = lists.find((l) => l.id === listId);
    if (!user || !list || list.ownerId !== user.uid) return;
    await updateDoc(doc(db, 'lists', listId), {
      sharedWith: friendIds,
      updatedAt: serverTimestamp(),
    });
  };

  return (
    <ListsContext.Provider value={{ lists, loading, createList, deleteList, addItem, deleteItem, toggleItem, toggleFavorite, shareList }}>
      {children}
    </ListsContext.Provider>
  );
}

export function useLists() {
  const context = useContext(ListsContext);
  if (!context) throw new Error('useLists must be used within a ListsProvider');
  return context;
}