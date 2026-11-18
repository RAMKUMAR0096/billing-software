const itemService = require('../../services/item');
const asyncHandler = require('../../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const items = await itemService.listItems(req.query);
    res.json({ success: true, items });
});

const getById = asyncHandler(async (req, res) => {
    const product = await itemService.getItemById(req.params.id);
    if (!product) {
        return res.status(404).json({ success: false, error: 'Product not found' });
    }
    res.json({ success: true, product });
});

const create = asyncHandler(async (req, res) => {
    const item = await itemService.createItem(req.body);

    res.status(201).json({
        success: true,
        item_id: item.item_id,
        item_code: item.item_code,
        message: 'Item and pricing tiers added successfully'
    });
});

const getNextCode = asyncHandler(async (req, res) => {
    const item_code = await itemService.getNextItemCode();

    res.json({
        success: true,
        item_code
    });
});



const update = asyncHandler(async (req, res) => {
    const updated = await itemService.updateItem(
        req.params.id,
        req.body
    );

    if (!updated) {
        return res.status(404).json({
            success: false,
            error: 'Product not found'
        });
    }

    res.json({
        success: true,
        message: 'Item and pricing tiers updated successfully'
    });
});

const remove = asyncHandler(async (req, res) => {
    const deleted = await itemService.deleteItem(req.params.id);
    if (!deleted) {
        return res.status(404).json({ success: false, error: 'Product not found' });
    }
    res.json({ success: true, message: 'Item deleted successfully' });
});

module.exports = { list, getById, create, getNextCode, update, remove };
