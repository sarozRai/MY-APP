import { ORDER_STATUS_CANCELLED, ORDER_STATUS_CONFIRMED } from "../constants/orderStatuses.js";
import { ROLE_ADMIN } from "../constants/roles.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import crypto from "crypto";
import { payViaKhalti } from "../utils/khaltiPayment.js";

const getOrders = async (status) => {
  let filter = {}

  if (status) filter.status = status;
  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .populate("user", "name email phone")
    .populate(
      "orderItems.product",
      "name category brand price description images quantity",
    );

  return orders;
};

const getOrderByUser = async (userId, status) => {
  const order = await Order.find({ user: userId, status })
    .sort({ createdAt: -1 })
    .populate("user", "name email")
    .populate(
      "orderItems.product",
      "name category brand price description imageUrl quantity",
    );

  return order;
};

const getOrderById = async (id) => {
  const order = await Order.findById(id)
    .populate("user", "name email")
    .populate(
      "orderItems.product",
      "name category brand price description images quantity",
    );

  if (!order)
    throw {
      status: 404,
      message: "Order not found!",
    };

  return order;
};

const cancelOrder = async (id, user) => {
  const order = await getOrderById(id);

  if (!user.role.includes(ROLE_ADMIN) && user._id != order.user._id)
    throw {
      status: 403,
      message: "Access Denied",
    };

  return await Order.findByIdAndUpdate(
    id,
    { status: ORDER_STATUS_CANCELLED },
    { new: true },
  )
    .populate("user", "name email")
    .populate(
      "orderItems.product",
      "name category brand price description images quantity",
    );
};

const deleteOrder = async (id) => {
  const deletedOrder = await Order.findByIdAndDelete(id);
  return deletedOrder;
};

const createOrder = async (data, userId) => {
  const orderNumber = crypto.randomUUID();

  return await Order.create({
    ...data,
    user: userId,
    orderNumber,
  });
};


const orderPaymentViaKhalti = async (id) => {
  const order = await getOrderById(id);

  const transactionId = crypto.randomUUID();

  const orderPayment = await Payment.create({
    transactionId,
    amount: order.totalPrice,
    method: "ONLINE",
  });

  await Order.findByIdAndUpdate(id, { payment: orderPayment._id });


  return await payViaKhalti({
    id,
    amount: order.totalPrice,
    purchaseOrderId: order.orderNumber,
    purchaseOrderName: order.orderItems[0].product.name,
    customer: order.user,
  });
};

const confirmOrderPayment = async (id, status) => {
  const order = await getOrderById(id);

  if (status.toUpperCase() !== "COMPLETED") {
    await Payment.findByIdAndUpdate(order.payment, {
      status: "FAILED"
    })

    throw {
      status: 400,
      message: "Payment failed!"
    }
  }

  await Payment.findByIdAndUpdate(order.payment, { status: "SUCCESS" })

  return await Order.findByIdAndUpdate(id, { status: ORDER_STATUS_CONFIRMED }, { new: true })
}

const updateOrderStatus = async (id, newStatus) => {
  const order = await getOrderById(id);

  if (!order) {
    throw new Error("Order not found")
  }



  return Order.findByIdAndUpdate(id, { status: newStatus }, { new: true })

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
