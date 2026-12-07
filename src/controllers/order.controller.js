import orderService from "../services/order.service.js";

const getOrders = async (req, res) => {
  try {
    const orders = await orderService.getOrders(req.query?.status);
    return res.send(orders);
  } catch (error) {
    return res.status(400).send(error.message);
  }
};

const getOrderByUser = async (req, res) => {
  try {
    const order = await orderService.getOrderByUser(req.user._id, req.query?.status);
    return res.send(order);
  } catch (error) {
    return res.status(400).send(error.message);
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await orderService.getOrderById(req.params.id);
    return res.send(order);
  } catch (error) {
    return res.status(error.status || 400).send(error.message);
  }
};

const cancelOrder = async (req, res) => {
  try {
    const cancelledOrder = await orderService.cancelOrder(
      req.params.id,
      req.user,
    );
    return res.send(cancelledOrder);
  } catch (error) {
    return res.status(error.status || 400).send(error.message);
  }
};

const deleteOrder = async (req, res) => {
  try {
    const deletedOrder = await orderService.deleteOrder(req.params.id);
    return res.send(deletedOrder);
  } catch (error) {
    return res.status(error.status || 400).send(error.message);
  }
};

const createOrder = async (req, res) => {
  try {
    const order = await orderService.createOrder(req.body, req.user._id);
    return res.send(order);
  } catch (error) {
    return res.status(400).send(error.message);
  }
};

const orderPaymentViaKhalti = async (req, res) => {
  try {
    const response = await orderService.orderPaymentViaKhalti(req.params.id);
    return res.send(response);
  } catch (error) {
    return res.status(400).send(error.message);
  }
};

const confirmOrderPayment = async (req, res) => {
  if (!req.body?.status) return res.status(400).send("Payment Status is required")
  try {
    const response = await orderService.confirmOrderPayment(req.params.id, req.body.status);
    return res.send(response);
  } catch (error) {
    return res.status(400).send(error.message);
  }
};

const updateOrderStatus = async (req, res) => {

  try {
    const orderId = req.params.id;
    const newStatus = req.body.status;

    if (!newStatus) {
      res.status(400).json({
        success: false,
        message: 'Order status required'
      })
    }

    const response = await orderService.updateOrderStatus(orderId, newStatus);

    return res.status(200).json({
      success: true,
      message: "Order status successfully updated",
      data: response
    })

  } catch (error) {
    return res.status(400).send(error.message);

  }

}


export default {
  createOrder,
  getOrders,
  getOrderByUser,
  getOrderById,
  cancelOrder,
  deleteOrder,
  orderPaymentViaKhalti,
  confirmOrderPayment,
  updateOrderStatus
};
