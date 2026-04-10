import { Router } from 'express';
import * as controller from '../controllers/trade-order.controller';
import { validateCreateTradeOrder, validateUpdateTradeOrder } from '../middlewares/validation.middleware';

const router = Router();

/**
 * @swagger
 * /trade_orders:
 *   get:
 *     summary: List trade orders (paginated)
 *     tags: [Trade Orders]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [pair, side, type, amount, price, status, category, createdAt]
 *           default: createdAt
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort direction
 *     responses:
 *       200:
 *         description: Paginated list of trade orders
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedTradeOrderResponse'
 */
router.get('/', controller.getAll);

/**
 * @swagger
 * /trade_orders/{id}:
 *   get:
 *     summary: Get a trade order by ID
 *     tags: [Trade Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Trade order ID
 *     responses:
 *       200:
 *         description: The trade order
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TradeOrder'
 *       404:
 *         description: Trade order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:id', controller.getById);

/**
 * @swagger
 * /trade_orders:
 *   post:
 *     summary: Create a new trade order
 *     tags: [Trade Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTradeOrderRequest'
 *     responses:
 *       201:
 *         description: Trade order created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TradeOrder'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/', validateCreateTradeOrder, controller.create);

/**
 * @swagger
 * /trade_orders/{id}:
 *   patch:
 *     summary: Update an existing trade order
 *     tags: [Trade Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Trade order ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTradeOrderRequest'
 *     responses:
 *       200:
 *         description: Trade order updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TradeOrder'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Trade order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.patch('/:id', validateUpdateTradeOrder, controller.update);

/**
 * @swagger
 * /trade_orders/{id}:
 *   delete:
 *     summary: Soft-delete a trade order
 *     tags: [Trade Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Trade order ID
 *     responses:
 *       200:
 *         description: Trade order deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TradeOrder'
 *       404:
 *         description: Trade order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/:id', controller.remove);

export default router;
