import React from 'react';
import { AuthProvider } from './src/context/AuthContext';
import { ListsProvider } from './src/context/ListsContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <ListsProvider>
        <AppNavigator />
      </ListsProvider>
    </AuthProvider>
  );
}
