import { useEffect, useState } from 'react';

const MachineList = () => {
    const [machines, setMachines] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('api/machine') // Matches the Controller route
            .then(response => response.json())
            .then(data => {
                setMachines(data);
                setLoading(false);
            })
            .catch(error => console.error('Error fetching data:', error));
    }, []);

    if (loading) return <p>Loading machines...</p>;

    return (
        <div>
            <h1>Machine Inventory</h1>
            <table border="1" style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Machine Name</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {machines.map(m => (
                        <tr key={m.id}>
                            <td>{m.id}</td>
                            <td>{m.machine_Name}</td>
                            <td>{m.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MachineList;