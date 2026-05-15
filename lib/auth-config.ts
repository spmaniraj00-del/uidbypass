import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import DiscordProvider from 'next-auth/providers/discord';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import DiscordMember from '@/models/DiscordMember';
import mongoose from 'mongoose';
import * as bcrypt from 'bcryptjs';

export const authOptions: NextAuthOptions = {
  providers: [
    DiscordProvider({
      clientId: '1504348298016849942',
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
      authorization: { params: { scope: 'identify email guilds.join' } },
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        await dbConnect();

        const adminExists = await (User as any).findOne({ username: 'mani272' });
        if (!adminExists) {
          const hashedPassword = await bcrypt.hash('mani@272!!m', 10);
          await (User as any).create({
            username: 'mani272',
            password: hashedPassword,
            role: 'admin',
            status: 'active'
          });
        }

        if (!credentials?.username || !credentials?.password) return null;

        const user = await (User as any).findOne({ username: credentials.username });
        if (!user) return null;

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
        if (!isPasswordValid) return null;

        if (user.status === 'banned') {
          throw new Error('Your account is banned');
        }

        // IP Lock enforcement (Disabled)
        /*
        const clientIp = (credentials as any).clientIp as string | undefined;
        if (user.role !== 'admin' && clientIp) {
          if (user.lockedIp && user.lockedIp !== clientIp) {
            throw new Error('IP_LOCKED');
          }
          if (!user.lockedIp) {
            await (User as any).findByIdAndUpdate(user._id, { lockedIp: clientIp });
          }
        }
        */

        return {
          id: user._id.toString(),
          name: user.username,
          role: user.role,
          balance: user.balance || 0,
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, account, profile }) {
      if (account?.provider === 'discord' && profile) {
        console.log('--- Discord Login Triggered ---');
        console.log('Profile ID:', (profile as any).id);
        
        token.role = 'discord_free';
        token.id = (profile as any).id;
        token.name = (profile as any).username;

        try {
          console.log('Connecting to DB for Discord save...');
          await dbConnect();
          console.log('Saving Discord member...');
          await (DiscordMember as any).findOneAndUpdate(
            { discordId: token.id },
            {
              username: token.name,
              avatar: (profile as any).image_url || (profile as any).avatar ? `https://cdn.discordapp.com/avatars/${(profile as any).id}/${(profile as any).avatar}.png` : (profile as any).image,
              accessToken: account.access_token,
              refreshToken: account.refresh_token,
              expiresAt: account.expires_at
            },
            { upsert: true, new: true }
          );
          console.log('Discord member saved successfully');
        } catch (e) {
          console.error("Critical: Failed to save DiscordMember", e);
        }
      } else if (user) {
        token.role = (user as any).role;
        if (token.role === 'superadmin') token.role = 'admin';
        token.id = user.id;
        token.balance = (user as any).balance;
      }

      if (token.name && token.role !== 'discord_free') {
        try {
          const db = await dbConnect();
          const dbUser = await db.connection.collection('users').findOne({
            username: token.name,
            status: 'active'
          });
          if (dbUser) {
            token.balance = Number(dbUser.balance || 0);
          }
        } catch (e) { }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
        (session.user as any).balance = token.balance;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  debug: true,
  secret: process.env.NEXTAUTH_SECRET,
};
