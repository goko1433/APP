import { integer as i, text as t, sqliteTable as table } from "drizzle-orm/sqlite-core";
export const players=table("players",{
 uid:t().primaryKey(),name:t().notNull().default(""), code:t().unique().notNull(),
 day:t().notNull(),used:i().notNull().default(0),spent:i().notNull().default(0),
 level:i().notNull().default(1),active:i().notNull().default(0),progress:i().notNull().default(0),
 stamp:i().notNull().default(0),running:i().notNull().default(0),sleep:i().notNull().default(0),
 handle:t().unique(),avatar:i().notNull().default(0),seen:i().notNull().default(0),
 joined:i().notNull().default(0),frozen:i().notNull().default(0),
 dream:i().notNull().default(1),collected:i().notNull().default(0),visits:i().notNull().default(0),
 track:i().notNull().default(0),night:i().notNull().default(1),
 failures:i().notNull().default(0),blocked:i().notNull().default(0),
 salt:t(),digest:t(),rescue:t(),revision:i().notNull().default(0),
 lastPlay:t(),streak:i().notNull().default(0),best:i().notNull().default(0)
});
export const orders=table("orders",{
 id:t().primaryKey(),uid:t().notNull().references(()=>players.uid),qty:i().notNull(),price:i().notNull(),
 status:t().notNull().default("pending"),created:i().notNull(),updated:i().notNull()
});
export const store=table("store",{
 id:i().primaryKey(),owner:t().notNull(),a:i().notNull().default(15),b:i().notNull().default(25),c:i().notNull().default(50),info:t().notNull().default("")
});
export const sessions=table('sessions',{token:t().primaryKey(),uid:t().notNull(),expires:i().notNull()})
export const changes=table('changes',{id:t().primaryKey(),at:i().notNull(),actor:t().notNull(),target:t().notNull(),detail:t().notNull(),delta:i().notNull().default(0)})
export const support=table('support',{id:t().primaryKey(),uid:t().notNull().references(()=>players.uid),question:t().notNull(),answer:t().notNull().default(''),created:i().notNull(),updated:i().notNull(),closed:i().notNull().default(0)})
export const logins=table('logins',{token:t().primaryKey(),uid:t().notNull().references(()=>players.uid),expires:i().notNull(),revision:i().notNull()})
export const throttle=table('throttle',{key:t().primaryKey(),until:i().notNull(),hits:i().notNull()})
