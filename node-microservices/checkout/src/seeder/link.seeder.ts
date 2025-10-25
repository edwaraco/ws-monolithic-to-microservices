import {createConnection, getRepository} from "typeorm";
import {Link} from "../entity/link.entity";
import {Product} from "../entity/product.entity";
import {Order} from "../entity/order.entity";
import {OrderItem} from "../entity/order-item.entity";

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

    const links = await oldConnection.manager.find(Link, {
        relations: ["products"]
    });

    const repository = getRepository(Link);

    for (const link of links) {
        await repository.save(link);
    }

    process.exit();
});
