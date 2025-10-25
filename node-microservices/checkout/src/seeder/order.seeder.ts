import {createConnection, getRepository} from "typeorm";
import {Order} from "../entity/order.entity";
import {OrderItem} from "../entity/order-item.entity";
import {Link} from "../entity/link.entity";
import {Product} from "../entity/product.entity";

createConnection().then(async () => {
    const oldConnection = await createConnection({
            name: "old",
            type: "mysql",
            host: process.env.OLD_DB_HOST || "host.docker.internal",
            port: parseInt(process.env.OLD_DB_PORT || "33066"),
            username: process.env.OLD_DB_USERNAME || "root",
            password: process.env.OLD_DB_PASSWORD || "root",
            database: process.env.OLD_DB_DATABASE || "ambassador",
            entities: [Link, Product, Order, OrderItem]
        }
    );

    const orders = await oldConnection.manager.find(Order, {
        relations: ['order_items']
    });

    const orderRepository = getRepository(Order);

    for (const order of orders) {
        await orderRepository.save(order);
    }

    process.exit();
});
