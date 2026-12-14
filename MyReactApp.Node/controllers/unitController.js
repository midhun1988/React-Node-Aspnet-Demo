import { getPool, sql } from '../db.js';

const getUnitValues = body => ({
    UnitCode: typeof body.UnitCode === 'string' ? body.UnitCode.trim() : '',
    SerialNo: body.SerialNo,
    Description: body.Description,
    Specs: body.Specs,
    Warranty: body.Warranty,
    Installation: body.Installation,
    PurchasedDate: body.PurchasedDate,
    SuppCode: body.SuppCode,
    LabCode: body.LabCode,
    CustodianNo: body.CustodianNo,
    CatCode: body.CatCode,
    StickerSpecs: body.StickerSpecs,
    ServiceTag: body.ServiceTag,
    MdlCode: body.MdlCode
});

const validateUnit = unit => {
    if (!unit.UnitCode || unit.UnitCode.length > 9) {
        return 'UnitCode is required and must be at most 9 characters.';
    }

    const stringFields = [
        ['SerialNo', 50],
        ['Description', 50],
        ['SuppCode', 3],
        ['LabCode', 3],
        ['CatCode', 3],
        ['StickerSpecs', 30],
        ['ServiceTag', 50]
    ];

    for (const [field, maxLength] of stringFields) {
        if (unit[field] !== undefined && unit[field] !== null
            && typeof unit[field] !== 'string') {
            return `${field} must be a string.`;
        }

        if (typeof unit[field] === 'string' && unit[field].length > maxLength) {
            return `${field} must be at most ${maxLength} characters.`;
        }
    }

    for (const field of ['CustodianNo', 'MdlCode']) {
        if (unit[field] !== undefined && unit[field] !== null && unit[field] !== '') {
            if (!/^-?\d+$/.test(String(unit[field]))) {
                return `${field} must be a whole number.`;
            }
        }
    }

    for (const field of ['Warranty', 'Installation', 'PurchasedDate']) {
        if (unit[field] !== undefined && unit[field] !== null && unit[field] !== '') {
            if (Number.isNaN(new Date(unit[field]).getTime())) {
                return `${field} must be a valid date.`;
            }
        }
    }

    return null;
};

const nullableValue = value => value === undefined || value === '' ? null : value;

const addUnitParameters = (request, unit) => {
    request.input('UnitCode', sql.NVarChar(9), unit.UnitCode);
    request.input('SerialNo', sql.NVarChar(50), nullableValue(unit.SerialNo));
    request.input('Description', sql.NVarChar(50), nullableValue(unit.Description));
    request.input('Specs', sql.NVarChar(sql.MAX), nullableValue(unit.Specs));
    request.input('Warranty', sql.DateTime, nullableValue(unit.Warranty));
    request.input('Installation', sql.DateTime, nullableValue(unit.Installation));
    request.input('PurchasedDate', sql.DateTime, nullableValue(unit.PurchasedDate));
    request.input('SuppCode', sql.NVarChar(3), nullableValue(unit.SuppCode));
    request.input('LabCode', sql.NVarChar(3), nullableValue(unit.LabCode));
    request.input('CustodianNo', sql.BigInt, nullableValue(unit.CustodianNo));
    request.input('CatCode', sql.NVarChar(3), nullableValue(unit.CatCode));
    request.input('StickerSpecs', sql.NVarChar(30), nullableValue(unit.StickerSpecs));
    request.input('ServiceTag', sql.NVarChar(50), nullableValue(unit.ServiceTag));
    request.input('MdlCode', sql.BigInt, nullableValue(unit.MdlCode));
};

const selectColumns = `
    [UnitCode], [SerialNo], [Description], [Specs], [Warranty], [Installation],
    [PurchasedDate], [SuppCode], [LabCode], [CustodianNo], [CatCode],
    [StickerSpecs], [ServiceTag], [MdlCode]
`;

export const getUnits = async (request, response) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query(`
            SELECT ${selectColumns}
            FROM [dbo].[tblUnit]
            ORDER BY [UnitCode]
        `);

        response.json(result.recordset);
    } catch (error) {
        console.error('Error getting units:', error);
        response.status(500).json({ message: 'Unable to load units.' });
    }
};

export const getUnit = async (request, response) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('UnitCode', sql.NVarChar(9), request.params.unitCode)
            .query(`
                SELECT ${selectColumns}
                FROM [dbo].[tblUnit]
                WHERE [UnitCode] = @UnitCode
            `);

        if (result.recordset.length === 0) {
            return response.status(404).json({ message: 'Unit not found.' });
        }

        response.json(result.recordset[0]);
    } catch (error) {
        console.error('Error getting unit:', error);
        response.status(500).json({ message: 'Unable to load unit.' });
    }
};

export const createUnit = async (request, response) => {
    const unit = getUnitValues(request.body);
    const validationError = validateUnit(unit);

    if (validationError) {
        return response.status(400).json({ message: validationError });
    }

    try {
        const pool = await getPool();
        const query = pool.request();
        addUnitParameters(query, unit);
        await query.query(`
            INSERT INTO [dbo].[tblUnit]
                (${selectColumns.replaceAll('[', '').replaceAll(']', '')})
            VALUES
                (@UnitCode, @SerialNo, @Description, @Specs, @Warranty, @Installation,
                 @PurchasedDate, @SuppCode, @LabCode, @CustodianNo, @CatCode,
                 @StickerSpecs, @ServiceTag, @MdlCode)
        `);

        response.status(201).json(unit);
    } catch (error) {
        console.error('Error creating unit:', error);
        response.status(500).json({ message: 'Unable to create unit.' });
    }
};

export const updateUnit = async (request, response) => {
    const unit = getUnitValues({ ...request.body, UnitCode: request.params.unitCode });
    const validationError = validateUnit(unit);

    if (validationError) {
        return response.status(400).json({ message: validationError });
    }

    try {
        const pool = await getPool();
        const query = pool.request();
        addUnitParameters(query, unit);
        const result = await query.query(`
            UPDATE [dbo].[tblUnit]
            SET [SerialNo] = @SerialNo,
                [Description] = @Description,
                [Specs] = @Specs,
                [Warranty] = @Warranty,
                [Installation] = @Installation,
                [PurchasedDate] = @PurchasedDate,
                [SuppCode] = @SuppCode,
                [LabCode] = @LabCode,
                [CustodianNo] = @CustodianNo,
                [CatCode] = @CatCode,
                [StickerSpecs] = @StickerSpecs,
                [ServiceTag] = @ServiceTag,
                [MdlCode] = @MdlCode
            WHERE [UnitCode] = @UnitCode
        `);

        if (result.rowsAffected[0] === 0) {
            return response.status(404).json({ message: 'Unit not found.' });
        }

        response.json(unit);
    } catch (error) {
        console.error('Error updating unit:', error);
        response.status(500).json({ message: 'Unable to update unit.' });
    }
};

export const deleteUnit = async (request, response) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('UnitCode', sql.NVarChar(9), request.params.unitCode)
            .query('DELETE FROM [dbo].[tblUnit] WHERE [UnitCode] = @UnitCode');

        if (result.rowsAffected[0] === 0) {
            return response.status(404).json({ message: 'Unit not found.' });
        }

        response.status(204).send();
    } catch (error) {
        console.error('Error deleting unit:', error);
        response.status(500).json({ message: 'Unable to delete unit.' });
    }
};
