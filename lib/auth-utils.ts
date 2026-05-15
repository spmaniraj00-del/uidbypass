import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import dbConnect from '@/lib/db';
import mongoose from 'mongoose';

function getUsersCollection() {
  return mongoose.connection.collection('users');
}

export async function validateRequest(request: Request) {
  try {
    await dbConnect();
    const users = getUsersCollection();

    const authHeader = request.headers.get('X-AUTH-KEY');
    if (authHeader && authHeader.trim().length > 10) {
      const apiKey = authHeader.trim();
      const user = await users.findOne({ apiKey, status: 'active', apiEnabled: true });

      if (user) {
        return {
          user: {
            name: user.username as string,
            role: user.role as string,
            id: user._id.toString(),
            balance: Number(user.balance || 0)
          },
          method: 'api_key'
        };
      }
    }

    const session = await getServerSession(authOptions);
    if (session?.user?.name) {
      const dbUser = await users.findOne({
        username: session.user?.name,
        status: 'active'
      });

      if (dbUser) {
        return {
          user: {
            name: dbUser.username as string,
            role: dbUser.role as string,
            id: dbUser._id.toString(),
            balance: Number(dbUser.balance || 0)
          },
          method: 'session'
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Auth Validation Error:', error);
    return null;
  }
}
