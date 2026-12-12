const router = require('express').Router();
const c = require('../controllers/taskController');
const { asyncHandler: h } = require('../middleware/errorHandler');

router.get('/stats', h(c.getStats)); // must be before '/:id'
router.route('/').get(h(c.listTasks)).post(h(c.createTask));
router.route('/:id').get(h(c.getTask)).put(h(c.updateTask)).delete(h(c.deleteTask));

module.exports = router;
