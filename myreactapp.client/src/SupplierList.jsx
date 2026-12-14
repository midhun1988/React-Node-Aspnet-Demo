import { useEffect, useState } from 'react';
import Pagination from './Pagination';

const emptyForm = {
    SuppCode: '',
    Name: '',
    ContactNo: '',
    Address: '',
    SlsRep: '',
    SlsGSM: '',
    MaintenanceRep: '',
    MaintenanceGSM: ''
};

const SupplierList = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchText, setSearchText] = useState('');
    const [form, setForm] = useState(emptyForm);
    const [editingSuppCode, setEditingSuppCode] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetch('/node-api/suppliers')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }

                return response.json();
            })
            .then(data => {
                setSuppliers(data);
                setLoading(false);
            })
            .catch(fetchError => {
                console.error('Error fetching suppliers:', fetchError);
                setError('Unable to load suppliers.');
                setLoading(false);
            });
    }, []);

    const handleChange = event => {
        const { name, value } = event.target;
        setForm(currentForm => ({ ...currentForm, [name]: value }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingSuppCode(null);
    };

    const handleSubmit = async event => {
        event.preventDefault();
        setError('');

        const isEditing = editingSuppCode !== null;
        const url = isEditing
            ? `/node-api/suppliers/${encodeURIComponent(editingSuppCode)}`
            : '/node-api/suppliers';

        try {
            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });

            if (!response.ok) {
                const errorResult = await response.json().catch(() => null);
                throw new Error(errorResult?.message || `Request failed: ${response.status}`);
            }

            const savedSupplier = await response.json();

            if (isEditing) {
                setSuppliers(currentSuppliers =>
                    currentSuppliers.map(supplier =>
                        supplier.SuppCode === editingSuppCode ? savedSupplier : supplier));
            } else {
                setSuppliers(currentSuppliers => [...currentSuppliers, savedSupplier]);
            }

            resetForm();
        } catch (submitError) {
            console.error('Error saving supplier:', submitError);
            setError(submitError.message || 'Unable to save supplier.');
        }
    };

    const handleEdit = supplier => {
        setForm({
            SuppCode: supplier.SuppCode ?? '',
            Name: supplier.Name ?? '',
            ContactNo: supplier.ContactNo ?? '',
            Address: supplier.Address ?? '',
            SlsRep: supplier.SlsRep ?? '',
            SlsGSM: supplier.SlsGSM ?? '',
            MaintenanceRep: supplier.MaintenanceRep ?? '',
            MaintenanceGSM: supplier.MaintenanceGSM ?? ''
        });
        setEditingSuppCode(supplier.SuppCode);
        setError('');
    };

    const handleDelete = async suppCode => {
        if (!window.confirm(`Delete supplier ${suppCode}?`)) {
            return;
        }

        setError('');

        try {
            const response = await fetch(`/node-api/suppliers/${encodeURIComponent(suppCode)}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                const errorResult = await response.json().catch(() => null);
                throw new Error(errorResult?.message || `Request failed: ${response.status}`);
            }

            setSuppliers(currentSuppliers =>
                currentSuppliers.filter(supplier => supplier.SuppCode !== suppCode));

            if (editingSuppCode === suppCode) {
                resetForm();
            }
        } catch (deleteError) {
            console.error('Error deleting supplier:', deleteError);
            setError(deleteError.message || 'Unable to delete supplier.');
        }
    };

    const filteredSuppliers = suppliers.filter(supplier => {
        const searchValue = searchText.toLowerCase();
        return Object.values(supplier).some(value =>
            String(value ?? '').toLowerCase().includes(searchValue));
    });
    const totalPages = Math.max(1, Math.ceil(filteredSuppliers.length / pageSize));
    const page = Math.min(currentPage, totalPages);
    const visibleSuppliers = filteredSuppliers.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    if (loading) return <p>Loading suppliers...</p>;

    return (
        <div>
            <h1>Suppliers</h1>
            {error && <p>{error}</p>}

            <form onSubmit={handleSubmit}>
                <h2>{editingSuppCode === null ? 'Add Supplier' : 'Edit Supplier'}</h2>
                <label>
                    Code:{' '}
                    <input
                        name="SuppCode"
                        value={form.SuppCode}
                        maxLength="3"
                        onChange={handleChange}
                        disabled={editingSuppCode !== null}
                        required
                    />
                </label>{' '}
                <label>
                    Name:{' '}
                    <input name="Name" value={form.Name} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <label>
                    Contact No:{' '}
                    <input name="ContactNo" value={form.ContactNo} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <label>
                    Address:{' '}
                    <input name="Address" value={form.Address} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <label>
                    Sales Rep:{' '}
                    <input name="SlsRep" value={form.SlsRep} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <label>
                    Sales GSM:{' '}
                    <input name="SlsGSM" value={form.SlsGSM} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <label>
                    Maintenance Rep:{' '}
                    <input name="MaintenanceRep" value={form.MaintenanceRep} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <label>
                    Maintenance GSM:{' '}
                    <input name="MaintenanceGSM" value={form.MaintenanceGSM} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <button type="submit">
                    {editingSuppCode === null ? 'Add' : 'Update'}
                </button>{' '}
                {editingSuppCode !== null && (
                    <button type="button" onClick={resetForm}>Cancel</button>
                )}
            </form>

            <p>
                <label>
                    Search Suppliers:{' '}
                    <input
                        type="search"
                        value={searchText}
                        onChange={event => {
                            setSearchText(event.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Search supplier details"
                    />
                </label>
            </p>

            <table border="1" style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                    <tr>
                        <th>Code</th>
                        <th>Name</th>
                        <th>Contact No</th>
                        <th>Address</th>
                        <th>Sales Rep</th>
                        <th>Sales GSM</th>
                        <th>Maintenance Rep</th>
                        <th>Maintenance GSM</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {visibleSuppliers.map(supplier => (
                        <tr key={supplier.SuppCode}>
                            <td>{supplier.SuppCode}</td>
                            <td>{supplier.Name}</td>
                            <td>{supplier.ContactNo}</td>
                            <td>{supplier.Address}</td>
                            <td>{supplier.SlsRep}</td>
                            <td>{supplier.SlsGSM}</td>
                            <td>{supplier.MaintenanceRep}</td>
                            <td>{supplier.MaintenanceGSM}</td>
                            <td>
                                <button type="button" onClick={() => handleEdit(supplier)}>
                                    Edit
                                </button>{' '}
                                <button type="button" onClick={() => handleDelete(supplier.SuppCode)}>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <Pagination
                currentPage={page}
                totalPages={totalPages}
                totalItems={filteredSuppliers.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
            />
        </div>
    );
};

export default SupplierList;
