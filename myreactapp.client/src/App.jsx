//import { useEffect, useState } from 'react';
import { useState } from 'react';
import './App.css';

import CategoryList from './CategoryList';
import ModelList from './ModelList';
import SupplierList from './SupplierList';
import UnitList from './UnitList';

function App() {
    const [activePage, setActivePage] = useState('categories');

    return (
        <div className="App">
            <header className="app-header">
                <div className="header-content">
                    <div>
                        <p className="eyebrow">Sample React App</p>
                        {/*<h1></h1>*/}
                    </div>
                    <span className="api-status">React + Node.js + ASP.NET Core</span>
                </div>
            </header>

            <nav className="app-nav" aria-label="Main navigation">
                <button className={activePage === 'categories' ? 'active' : ''} type="button" onClick={() => setActivePage('categories')}>
                    Categories
                </button>{' '}
                <button className={activePage === 'models' ? 'active' : ''} type="button" onClick={() => setActivePage('models')}>
                    Models
                </button>
                {' '}
                <button className={activePage === 'suppliers' ? 'active' : ''} type="button" onClick={() => setActivePage('suppliers')}>
                    Suppliers
                </button>
                {' '}
                <button className={activePage === 'units' ? 'active' : ''} type="button" onClick={() => setActivePage('units')}>
                    Units
                </button>
            </nav>

            <main className="app-content">
                {activePage === 'categories' && <CategoryList />}
                {activePage === 'models' && <ModelList />}
                {activePage === 'suppliers' && <SupplierList />}
                {activePage === 'units' && <UnitList />}
            </main>

            <footer className="app-footer">
                <p>Sample React App </p>
                <p>Built with React, Node.js and ASP.NET Core</p>
            </footer>
        </div>
    );
}

export default App;



