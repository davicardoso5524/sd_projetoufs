import React from 'react';
import ReactDOM from 'react-dom/client';
import { AuctionProvider } from './context/AuctionContext';
import { App } from './App';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuctionProvider>
      <App />
    </AuctionProvider>
  </React.StrictMode>
);
