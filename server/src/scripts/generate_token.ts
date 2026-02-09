import { User, sequelize } from '../models';
import jwt from 'jsonwebtoken'; // @ts-ignore
import { config } from '../config';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const generateToken = async () => {
    try {
        await sequelize.authenticate();

        const email = 'admin@workflow.com';
        const password = 'password123';

        let user = await User.findOne({ where: { email } });

        if (!user) {
            const passwordHash = await bcrypt.hash(password, 10);
            user = await User.create({
                name: 'Admin User',
                email,
                passwordHash,
                role: 'ADMIN'
            });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            config.jwtSecret,
            { expiresIn: '30d' }
        );

        const outputPath = path.resolve(__dirname, '../../token.txt');
        fs.writeFileSync(outputPath, token);
        console.log(`Token written to ${outputPath}`);

    } catch (error) {
        console.error('Failed:', error);
    } finally {
        await sequelize.close();
        process.exit();
    }
};

generateToken();
