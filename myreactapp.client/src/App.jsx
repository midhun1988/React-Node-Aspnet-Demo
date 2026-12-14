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
            <nav>
                <button type="button" onClick={() => setActivePage('categories')}>
                    Categories
                </button>{' '}
                <button type="button" onClick={() => setActivePage('models')}>
                    Models
                </button>
                {' '}
                <button type="button" onClick={() => setActivePage('suppliers')}>
                    Suppliers
                </button>
                {' '}
                <button type="button" onClick={() => setActivePage('units')}>
                    Units
                </button>
            </nav>

            {activePage === 'categories' && <CategoryList />}
            {activePage === 'models' && <ModelList />}
            {activePage === 'suppliers' && <SupplierList />}
            {activePage === 'units' && <UnitList />}
        </div>
    );
}

export default App;

//function App() {
//    const [forecasts, setForecasts] = useState();

//    useEffect(() => {
//        populateWeatherData();
//    }, []);

//    const contents = forecasts === undefined
//        ? <p><em>Loading... Please refresh once the ASP.NET backend has started. See <a href="https://aka.ms/jspsintegrationreact">https://aka.ms/jspsintegrationreact</a> for more details.</em></p>
//        : <table className="table table-striped" aria-labelledby="tableLabel">
//            <thead>
//                <tr>
//                    <th>Date</th>
//                    <th>Temp. (C)</th>
//                    <th>Temp. (F)</th>
//                    <th>Summary</th>
//                </tr>
//            </thead>
//            <tbody>
//                {forecasts.map(forecast =>
//                    <tr key={forecast.date}>
//                        <td>{forecast.date}</td>
//                        <td>{forecast.temperatureC}</td>
//                        <td>{forecast.temperatureF}</td>
//                        <td>{forecast.summary}</td>
//                    </tr>
//                )}
//            </tbody>
//        </table>;

//    return (
//        <div>
//            <h1 id="tableLabel">Weather forecast</h1>
//            <p>This component demonstrates fetching data from the server.</p>
//            {contents}
//        </div>
//    );
    
//    async function populateWeatherData() {
//        const response = await fetch('weatherforecast');
//        if (response.ok) {
//            const data = await response.json();
//            setForecasts(data);
//        }
//    }
//}

