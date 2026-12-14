import { useEffect, useState } from 'react';
import Pagination from './Pagination';

const CategoryList = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [form, setForm] = useState({ catCode: '', descript: '', seq: '' });
    const [editingCatCode, setEditingCatCode] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetch('api/category')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }

                return response.json();
            })
            .then(data => {
                setCategories(data);
                setLoading(false);
            })
            .catch(fetchError => {
                console.error('Error fetching categories:', fetchError);
                setError('Unable to load categories.');
                setLoading(false);
            });
    }, []);

    const handleChange = event => {
        const { name, value } = event.target;
        setForm(currentForm => ({ ...currentForm, [name]: value }));
    };

    const resetForm = () => {
        setForm({ catCode: '', descript: '', seq: '' });
        setEditingCatCode(null);
    };

    const handleSubmit = async event => {
        event.preventDefault();
        setError('');

        const isEditing = editingCatCode !== null;
        const url = isEditing
            ? `api/category/${encodeURIComponent(editingCatCode)}`
            : 'api/category';

        try {
            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    catCode: form.catCode,
                    descript: form.descript,
                    seq: Number(form.seq)
                })
            });

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }

            const savedCategory = await response.json();

            if (isEditing) {
                setCategories(currentCategories =>
                    currentCategories.map(category =>
                        category.catCode === editingCatCode ? savedCategory : category));
            } else {
                setCategories(currentCategories => [...currentCategories, savedCategory]);
            }

            resetForm();
        } catch (submitError) {
            console.error('Error saving category:', submitError);
            setError('Unable to save category.');
        }
    };

    const filteredCategories = categories.filter(category => {
        const searchValue = searchText.toLowerCase();
        return category.catCode.toLowerCase().includes(searchValue)
            || category.descript.toLowerCase().includes(searchValue)
            || String(category.seq).includes(searchValue);
    });
    const totalPages = Math.max(1, Math.ceil(filteredCategories.length / pageSize));
    const page = Math.min(currentPage, totalPages);
    const visibleCategories = filteredCategories.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    const handleEdit = category => {
        setForm({
            catCode: category.catCode,
            descript: category.descript,
            seq: category.seq
        });
        setEditingCatCode(category.catCode);
        setError('');
    };

    const handleDelete = async catCode => {
        if (!window.confirm(`Delete category ${catCode}?`)) {
            return;
        }

        setError('');

        try {
            const response = await fetch(`api/category/${encodeURIComponent(catCode)}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }

            setCategories(currentCategories =>
                currentCategories.filter(category => category.catCode !== catCode));

            if (editingCatCode === catCode) {
                resetForm();
            }
        } catch (deleteError) {
            console.error('Error deleting category:', deleteError);
            setError('Unable to delete category.');
        }
    };

    if (loading) return <p>Loading categories...</p>;

    return (
        <div>
            <h1>Categories</h1>
            {error && <p>{error}</p>}

            <label>
                Search Categories:{' '}
                <input
                    type="search"
                    value={searchText}
                    onChange={event => {
                        setSearchText(event.target.value);
                        setCurrentPage(1);
                    }}
                    placeholder="Code, description or sequence"
                />
            </label>

            <form onSubmit={handleSubmit}>
                <h2>{editingCatCode === null ? 'Add Category' : 'Edit Category'}</h2>
                <label>
                    Category Code:{' '}
                    <input
                        name="catCode"
                        value={form.catCode}
                        onChange={handleChange}
                        disabled={editingCatCode !== null}
                        required
                    />
                </label>{' '}
                <label>
                    Description:{' '}
                    <input
                        name="descript"
                        value={form.descript}
                        onChange={handleChange}
                        required
                    />
                </label>{' '}
                <label>
                    Sequence:{' '}
                    <input
                        name="seq"
                        type="number"
                        value={form.seq}
                        onChange={handleChange}
                        required
                    />
                </label>{' '}
                <button type="submit">
                    {editingCatCode === null ? 'Add' : 'Update'}
                </button>{' '}
                {editingCatCode !== null && (
                    <button type="button" onClick={resetForm}>Cancel</button>
                )}
            </form>

            <table border="1" style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                    <tr>
                        <th>Category Code</th>
                        <th>Description</th>
                        <th>Sequence</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {visibleCategories.map(category => (
                        <tr key={category.catCode}>
                            <td>{category.catCode}</td>
                            <td>{category.descript}</td>
                            <td>{category.seq}</td>
                            <td>
                                <button type="button" onClick={() => handleEdit(category)}>
                                    Edit
                                </button>{' '}
                                <button type="button" onClick={() => handleDelete(category.catCode)}>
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
                totalItems={filteredCategories.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
            />
        </div>
    );
};

export default CategoryList;
