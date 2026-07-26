import React, { ReactNode } from 'react';
import { AuthProvider } from './AuthContext';
import { ThemeProvider } from './ThemeContext';
import { DocumentProvider } from './DocumentContext';
import { EditorProvider } from './EditorContext';

export const AppProvider = ({ children }: { children: ReactNode }) => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <DocumentProvider>
          <EditorProvider>
            {children}
          </EditorProvider>
        </DocumentProvider>
      </ThemeProvider>
    </AuthProvider>
  );
};
