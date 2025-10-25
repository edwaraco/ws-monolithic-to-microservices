import {createConnection, getRepository} from "typeorm";
import bcryptjs from "bcryptjs";
import {User} from "../entity/user.entity";

createConnection().then(async () => {
    const password = await bcryptjs.hash("1234", 10);
    const oldConnection = await createConnection({
            name: "old",
            type: "mysql",
            host: process.env.OLD_DB_HOST || "host.docker.internal",
            port: parseInt(process.env.OLD_DB_PORT || "33066"),
            username: process.env.OLD_DB_USERNAME || "root",
            password: process.env.OLD_DB_PASSWORD || "root",
            database: process.env.OLD_DB_DATABASE || "ambassador",
            entities: [User]
        }
    );

    const users = await oldConnection.manager.find(User);

    const repository = getRepository(User);

    for (const user of users) {
        user.password = password;
        await repository.save(user);
    }

    process.exit();
});
