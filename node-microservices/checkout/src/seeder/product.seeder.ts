import {createConnection, getRepository} from "typeorm";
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
            entities: [Product]
        }
    );

    const products = await oldConnection.manager.find(Product);

    const repository = getRepository(Product);

    for (const product of products) {
        await repository.save(product);
    }

    process.exit();
});
