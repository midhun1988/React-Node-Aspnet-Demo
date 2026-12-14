import { getPool, sql } from '../db.js';

const getSupplierValues = body => ({
    SuppCode: typeof body.SuppCode === 'string' ? body.SuppCode.trim() : '',
    Name: body.Name,
    ContactNo: body.ContactNo,
    Address: body.Address,
    SlsRep: body.SlsRep,
    SlsGSM: body.SlsGSM,
    MaintenanceRep: body.MaintenanceRep,
    MaintenanceGSM: body.MaintenanceGSM
});

const validateSupplier = supplier => {
    if (!supplier.SuppCode || supplier.SuppCode.length > 3) {
        return 'SuppCode is required and must be at most 3 characters.';
    }

    const fields = [
        ['Name', 50],
        ['ContactNo', 50],
        ['Address', 50],
        ['SlsRep', 50],
        ['SlsGSM', 50],
        ['MaintenanceRep', 50],
        ['MaintenanceGSM', 50]
    ];

    for (const [field, maxLength] of fields) {
        if (supplier[field] !== undefined && supplier[field] !== null
            && typeof supplier[field] !== 'string') {
            return `${field} must be a string.`;
        }

        if (typeof supplier[field] === 'string' && supplier[field].length > maxLength) {
            return `${field} must be at most ${maxLength} characters.`;
        }
    }

    return null;
};

const addSupplierParameters = (request, supplier) => {
    request.input('SuppCode', sql.NVarChar(3), supplier.SuppCode);
    request.input('Name', sql.NVarChar(50), supplier.Name ?? null);
    request.input('ContactNo', sql.NVarChar(50), supplier.ContactNo ?? null);
    request.input('Address', sql.NVarChar(50), supplier.Address ?? null);
    request.input('SlsRep', sql.NVarChar(50), supplier.SlsRep ?? null);
    request.input('SlsGSM', sql.NVarChar(50), supplier.SlsGSM ?? null);
    request.input('MaintenanceRep', sql.NVarChar(50), supplier.MaintenanceRep ?? null);
    request.input('MaintenanceGSM', sql.NVarChar(50), supplier.MaintenanceGSM ?? null);
};

export const getSuppliers = async (request, response) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query(`
            SELECT [SuppCode], [Name], [ContactNo], [Address], [SlsRep], [SlsGSM],
                   [MaintenanceRep], [MaintenanceGSM]
            FROM [dbo].[tblSupplier]
            ORDER BY [SuppCode]
        `);

        response.json(result.recordset);
    } catch (error) {
        console.error('Error getting suppliers:', error);
        response.status(500).json({ message: 'Unable to load suppliers.' });
    }
};

export const getSupplier = async (request, response) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('SuppCode', sql.NVarChar(3), request.params.suppCode)
            .query(`
                SELECT [SuppCode], [Name], [ContactNo], [Address], [SlsRep], [SlsGSM],
                       [MaintenanceRep], [MaintenanceGSM]
                FROM [dbo].[tblSupplier]
                WHERE [SuppCode] = @SuppCode
            `);

        if (result.recordset.length === 0) {
            return response.status(404).json({ message: 'Supplier not found.' });
        }

        response.json(result.recordset[0]);
    } catch (error) {
        console.error('Error getting supplier:', error);
        response.status(500).json({ message: 'Unable to load supplier.' });
    }
};

export const createSupplier = async (request, response) => {
    const supplier = getSupplierValues(request.body);
    const validationError = validateSupplier(supplier);

    if (validationError) {
        return response.status(400).json({ message: validationError });
    }

    try {
        const pool = await getPool();
        const query = pool.request();
        addSupplierParameters(query, supplier);
        await query.query(`
            INSERT INTO [dbo].[tblSupplier]
                ([SuppCode], [Name], [ContactNo], [Address], [SlsRep], [SlsGSM],
                 [MaintenanceRep], [MaintenanceGSM])
            VALUES
                (@SuppCode, @Name, @ContactNo, @Address, @SlsRep, @SlsGSM,
                 @MaintenanceRep, @MaintenanceGSM)
        `);

        response.status(201).json(supplier);
    } catch (error) {
        console.error('Error creating supplier:', error);
        response.status(500).json({ message: 'Unable to create supplier.' });
    }
};

export const updateSupplier = async (request, response) => {
    const supplier = getSupplierValues({ ...request.body, SuppCode: request.params.suppCode });
    const validationError = validateSupplier(supplier);

    if (validationError) {
        return response.status(400).json({ message: validationError });
    }

    try {
        const pool = await getPool();
        const query = pool.request();
        addSupplierParameters(query, supplier);
        const result = await query.query(`
            UPDATE [dbo].[tblSupplier]
            SET [Name] = @Name,
                [ContactNo] = @ContactNo,
                [Address] = @Address,
                [SlsRep] = @SlsRep,
                [SlsGSM] = @SlsGSM,
                [MaintenanceRep] = @MaintenanceRep,
                [MaintenanceGSM] = @MaintenanceGSM
            WHERE [SuppCode] = @SuppCode
        `);

        if (result.rowsAffected[0] === 0) {
            return response.status(404).json({ message: 'Supplier not found.' });
        }

        response.json(supplier);
    } catch (error) {
        console.error('Error updating supplier:', error);
        response.status(500).json({ message: 'Unable to update supplier.' });
    }
};

export const deleteSupplier = async (request, response) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('SuppCode', sql.NVarChar(3), request.params.suppCode)
            .query('DELETE FROM [dbo].[tblSupplier] WHERE [SuppCode] = @SuppCode');

        if (result.rowsAffected[0] === 0) {
            return response.status(404).json({ message: 'Supplier not found.' });
        }

        response.status(204).send();
    } catch (error) {
        console.error('Error deleting supplier:', error);
        response.status(500).json({ message: 'Unable to delete supplier.' });
    }
};
