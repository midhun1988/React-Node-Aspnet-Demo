import { useEffect, useState } from 'react';
import Pagination from './Pagination';

const emptyForm = {
    UnitCode: '',
    SerialNo: '',
    Description: '',
    Specs: '',
    Warranty: '',
    Installation: '',
    PurchasedDate: '',
    SuppCode: '',
    LabCode: '',
    CustodianNo: '',
    CatCode: '',
    StickerSpecs: '',
    ServiceTag: '',
    MdlCode: ''
};

const dateInputValue = value => value ? value.substring(0, 10) : '';

const UnitList = () => {
    const [units, setUnits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchText, setSearchText] = useState('');
    const [form, setForm] = useState(emptyForm);
    const [editingUnitCode, setEditingUnitCode] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetch('/node-api/units')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }

                return response.json();
            })
            .then(data => {
                setUnits(data);
                setLoading(false);
            })
            .catch(fetchError => {
                console.error('Error fetching units:', fetchError);
                setError('Unable to load units.');
                setLoading(false);
            });
    }, []);

    const handleChange = event => {
        const { name, value } = event.target;
        setForm(currentForm => ({ ...currentForm, [name]: value }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingUnitCode(null);
    };

    const nullableNumber = value => value === '' ? null : Number(value);

    const handleSubmit = async event => {
        event.preventDefault();
        setError('');

        const isEditing = editingUnitCode !== null;
        const url = isEditing
            ? `/node-api/units/${encodeURIComponent(editingUnitCode)}`
            : '/node-api/units';

        const requestBody = {
            ...form,
            CustodianNo: nullableNumber(form.CustodianNo),
            MdlCode: nullableNumber(form.MdlCode)
        };

        try {
            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorResult = await response.json().catch(() => null);
                throw new Error(errorResult?.message || `Request failed: ${response.status}`);
            }

            const savedUnit = await response.json();

            if (isEditing) {
                setUnits(currentUnits =>
                    currentUnits.map(unit =>
                        unit.UnitCode === editingUnitCode ? savedUnit : unit));
            } else {
                setUnits(currentUnits => [...currentUnits, savedUnit]);
            }

            resetForm();
        } catch (submitError) {
            console.error('Error saving unit:', submitError);
            setError(submitError.message || 'Unable to save unit.');
        }
    };

    const handleEdit = unit => {
        setForm({
            UnitCode: unit.UnitCode ?? '',
            SerialNo: unit.SerialNo ?? '',
            Description: unit.Description ?? '',
            Specs: unit.Specs ?? '',
            Warranty: dateInputValue(unit.Warranty),
            Installation: dateInputValue(unit.Installation),
            PurchasedDate: dateInputValue(unit.PurchasedDate),
            SuppCode: unit.SuppCode ?? '',
            LabCode: unit.LabCode ?? '',
            CustodianNo: unit.CustodianNo ?? '',
            CatCode: unit.CatCode ?? '',
            StickerSpecs: unit.StickerSpecs ?? '',
            ServiceTag: unit.ServiceTag ?? '',
            MdlCode: unit.MdlCode ?? ''
        });
        setEditingUnitCode(unit.UnitCode);
        setError('');
    };

    const handleDelete = async unitCode => {
        if (!window.confirm(`Delete unit ${unitCode}?`)) {
            return;
        }

        setError('');

        try {
            const response = await fetch(`/node-api/units/${encodeURIComponent(unitCode)}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                const errorResult = await response.json().catch(() => null);
                throw new Error(errorResult?.message || `Request failed: ${response.status}`);
            }

            setUnits(currentUnits =>
                currentUnits.filter(unit => unit.UnitCode !== unitCode));

            if (editingUnitCode === unitCode) {
                resetForm();
            }
        } catch (deleteError) {
            console.error('Error deleting unit:', deleteError);
            setError(deleteError.message || 'Unable to delete unit.');
        }
    };

    const filteredUnits = units.filter(unit => {
        const searchValue = searchText.toLowerCase();
        return Object.values(unit).some(value =>
            String(value ?? '').toLowerCase().includes(searchValue));
    });
    const totalPages = Math.max(1, Math.ceil(filteredUnits.length / pageSize));
    const page = Math.min(currentPage, totalPages);
    const visibleUnits = filteredUnits.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    if (loading) return <p>Loading units...</p>;

    return (
        <div>
            <h1>Units</h1>
            {error && <p>{error}</p>}

            <form onSubmit={handleSubmit}>
                <h2>{editingUnitCode === null ? 'Add Unit' : 'Edit Unit'}</h2>
                <label>
                    Unit Code:{' '}
                    <input
                        name="UnitCode"
                        value={form.UnitCode}
                        maxLength="9"
                        onChange={handleChange}
                        disabled={editingUnitCode !== null}
                        required
                    />
                </label>{' '}
                <label>
                    Serial No:{' '}
                    <input name="SerialNo" value={form.SerialNo} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <label>
                    Description:{' '}
                    <input name="Description" value={form.Description} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <label>
                    Specs:{' '}
                    <textarea name="Specs" value={form.Specs} onChange={handleChange} />
                </label>{' '}
                <label>
                    Warranty:{' '}
                    <input name="Warranty" type="date" value={form.Warranty} onChange={handleChange} />
                </label>{' '}
                <label>
                    Installation:{' '}
                    <input name="Installation" type="date" value={form.Installation} onChange={handleChange} />
                </label>{' '}
                <label>
                    Purchased Date:{' '}
                    <input name="PurchasedDate" type="date" value={form.PurchasedDate} onChange={handleChange} />
                </label>{' '}
                <label>
                    Supplier Code:{' '}
                    <input name="SuppCode" value={form.SuppCode} maxLength="3" onChange={handleChange} />
                </label>{' '}
                <label>
                    Lab Code:{' '}
                    <input name="LabCode" value={form.LabCode} maxLength="3" onChange={handleChange} />
                </label>{' '}
                <label>
                    Custodian No:{' '}
                    <input name="CustodianNo" type="number" value={form.CustodianNo} onChange={handleChange} />
                </label>{' '}
                <label>
                    Category Code:{' '}
                    <input name="CatCode" value={form.CatCode} maxLength="3" onChange={handleChange} />
                </label>{' '}
                <label>
                    Sticker Specs:{' '}
                    <input name="StickerSpecs" value={form.StickerSpecs} maxLength="30" onChange={handleChange} />
                </label>{' '}
                <label>
                    Service Tag:{' '}
                    <input name="ServiceTag" value={form.ServiceTag} maxLength="50" onChange={handleChange} />
                </label>{' '}
                <label>
                    Model Code:{' '}
                    <input name="MdlCode" type="number" value={form.MdlCode} onChange={handleChange} />
                </label>{' '}
                <button type="submit">
                    {editingUnitCode === null ? 'Add' : 'Update'}
                </button>{' '}
                {editingUnitCode !== null && (
                    <button type="button" onClick={resetForm}>Cancel</button>
                )}
            </form>

            <p>
                <label>
                    Search Units:{' '}
                    <input
                        type="search"
                        value={searchText}
                        onChange={event => {
                            setSearchText(event.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Search unit details"
                    />
                </label>
            </p>

            <table border="1" style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                    <tr>
                        <th>Unit Code</th>
                        <th>Serial No</th>
                        <th>Description</th>
                        <th>Specs</th>
                        <th>Warranty</th>
                        <th>Installation</th>
                        <th>Purchased Date</th>
                        <th>Supplier</th>
                        <th>Lab</th>
                        <th>Custodian</th>
                        <th>Category</th>
                        <th>Sticker Specs</th>
                        <th>Service Tag</th>
                        <th>Model</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {visibleUnits.map(unit => (
                        <tr key={unit.UnitCode}>
                            <td>{unit.UnitCode}</td>
                            <td>{unit.SerialNo}</td>
                            <td>{unit.Description}</td>
                            <td>{unit.Specs}</td>
                            <td>{dateInputValue(unit.Warranty)}</td>
                            <td>{dateInputValue(unit.Installation)}</td>
                            <td>{dateInputValue(unit.PurchasedDate)}</td>
                            <td>{unit.SuppCode}</td>
                            <td>{unit.LabCode}</td>
                            <td>{unit.CustodianNo}</td>
                            <td>{unit.CatCode}</td>
                            <td>{unit.StickerSpecs}</td>
                            <td>{unit.ServiceTag}</td>
                            <td>{unit.MdlCode}</td>
                            <td>
                                <button type="button" onClick={() => handleEdit(unit)}>
                                    Edit
                                </button>{' '}
                                <button type="button" onClick={() => handleDelete(unit.UnitCode)}>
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
                totalItems={filteredUnits.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
            />
        </div>
    );
};

export default UnitList;
