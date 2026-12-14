import { useEffect, useState } from 'react';
import Pagination from './Pagination';

const emptyForm = { mdlCode: '', mdlDesc: '' };

const ModelList = () => {
    const [models, setModels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [form, setForm] = useState(emptyForm);
    const [editingMdlCode, setEditingMdlCode] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetch('api/model')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }

                return response.json();
            })
            .then(data => {
                setModels(data);
                setLoading(false);
            })
            .catch(fetchError => {
                console.error('Error fetching models:', fetchError);
                setError('Unable to load models.');
                setLoading(false);
            });
    }, []);

    const handleChange = event => {
        const { name, value } = event.target;
        setForm(currentForm => ({ ...currentForm, [name]: value }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingMdlCode(null);
    };

    const handleSubmit = async event => {
        event.preventDefault();
        setError('');

        const isEditing = editingMdlCode !== null;
        const url = isEditing
            ? `api/model/${editingMdlCode}`
            : 'api/model';

        try {
            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mdlCode: Number(form.mdlCode),
                    mdlDesc: form.mdlDesc
                })
            });

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }

            const savedModel = await response.json();

            if (isEditing) {
                setModels(currentModels =>
                    currentModels.map(model =>
                        model.mdlCode === editingMdlCode ? savedModel : model));
            } else {
                setModels(currentModels => [...currentModels, savedModel]);
            }

            resetForm();
        } catch (submitError) {
            console.error('Error saving model:', submitError);
            setError('Unable to save model.');
        }
    };

    const filteredModels = models.filter(model => {
        const searchValue = searchText.toLowerCase();
        return String(model.mdlCode).includes(searchValue)
            || model.mdlDesc.toLowerCase().includes(searchValue);
    });
    const totalPages = Math.max(1, Math.ceil(filteredModels.length / pageSize));
    const page = Math.min(currentPage, totalPages);
    const visibleModels = filteredModels.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    const handleEdit = model => {
        setForm({
            mdlCode: model.mdlCode,
            mdlDesc: model.mdlDesc
        });
        setEditingMdlCode(model.mdlCode);
        setError('');
    };

    const handleDelete = async mdlCode => {
        if (!window.confirm(`Delete model ${mdlCode}?`)) {
            return;
        }

        setError('');

        try {
            const response = await fetch(`api/model/${mdlCode}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }

            setModels(currentModels =>
                currentModels.filter(model => model.mdlCode !== mdlCode));

            if (editingMdlCode === mdlCode) {
                resetForm();
            }
        } catch (deleteError) {
            console.error('Error deleting model:', deleteError);
            setError('Unable to delete model.');
        }
    };

    if (loading) return <p>Loading models...</p>;

    return (
        <div>
            <h1>Models</h1>
            {error && <p>{error}</p>}

            <label>
                Search Models:{' '}
                <input
                    type="search"
                    value={searchText}
                    onChange={event => {
                        setSearchText(event.target.value);
                        setCurrentPage(1);
                    }}
                    placeholder="Code or description"
                />
            </label>

            <form onSubmit={handleSubmit}>
                <h2>{editingMdlCode === null ? 'Add Model' : 'Edit Model'}</h2>
                <label>
                    Model Code:{' '}
                    <input
                        name="mdlCode"
                        type="number"
                        value={form.mdlCode}
                        onChange={handleChange}
                        disabled={editingMdlCode !== null}
                        required
                    />
                </label>{' '}
                <label>
                    Description:{' '}
                    <input
                        name="mdlDesc"
                        value={form.mdlDesc}
                        maxLength="50"
                        onChange={handleChange}
                        required
                    />
                </label>{' '}
                <button type="submit">
                    {editingMdlCode === null ? 'Add' : 'Update'}
                </button>{' '}
                {editingMdlCode !== null && (
                    <button type="button" onClick={resetForm}>Cancel</button>
                )}
            </form>

            <table border="1" style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                    <tr>
                        <th>Model Code</th>
                        <th>Description</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {visibleModels.map(model => (
                        <tr key={model.mdlCode}>
                            <td>{model.mdlCode}</td>
                            <td>{model.mdlDesc}</td>
                            <td>
                                <button type="button" onClick={() => handleEdit(model)}>
                                    Edit
                                </button>{' '}
                                <button type="button" onClick={() => handleDelete(model.mdlCode)}>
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
                totalItems={filteredModels.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
            />
        </div>
    );
};

export default ModelList;
