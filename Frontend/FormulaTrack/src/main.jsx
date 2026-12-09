import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {AuthProvider} from './lib/auth';
import {FavoritesProvider} from './lib/favorites';
import App from './App';
import './styles/app.css';
createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><AuthProvider><FavoritesProvider><App/></FavoritesProvider></AuthProvider></BrowserRouter></React.StrictMode>);
