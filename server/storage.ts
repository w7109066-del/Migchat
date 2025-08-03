import {
  users,
  chatRooms,
  chatMessages,
  roomMemberships,
  storeItems,
  userPurchases,
  feedPosts,
  type User,
  type UpsertUser,
  type ChatRoom,
  type InsertChatRoom,
  type ChatMessage,
  type InsertChatMessage,
  type RoomMembership,
  type StoreItem,
  type UserPurchase,
  type FeedPost,
  type InsertFeedPost,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, data: Partial<User>): Promise<User>;
  
  // Chat room operations
  getChatRooms(): Promise<ChatRoom[]>;
  getChatRoom(id: string): Promise<ChatRoom | undefined>;
  createChatRoom(room: InsertChatRoom, ownerId: string): Promise<ChatRoom>;
  updateRoomUserCount(roomId: string, increment: boolean): Promise<void>;
  
  // Chat message operations
  getChatMessages(roomId: string, limit?: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage, userId: string): Promise<ChatMessage>;
  
  // Room membership operations
  joinRoom(userId: string, roomId: string): Promise<RoomMembership>;
  leaveRoom(userId: string, roomId: string): Promise<void>;
  getRoomMembers(roomId: string): Promise<RoomMembership[]>;
  updateUserOnlineStatus(userId: string, roomId: string, isOnline: boolean): Promise<void>;
  
  // Store operations
  getStoreItems(category?: string): Promise<StoreItem[]>;
  getStoreItem(id: string): Promise<StoreItem | undefined>;
  purchaseItem(userId: string, itemId: string): Promise<UserPurchase>;
  getUserPurchases(userId: string): Promise<UserPurchase[]>;
  
  // Feed operations
  getFeedPosts(limit?: number): Promise<FeedPost[]>;
  createFeedPost(post: InsertFeedPost, userId: string): Promise<FeedPost>;
  likeFeedPost(postId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(id: string, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Chat room operations
  async getChatRooms(): Promise<ChatRoom[]> {
    return await db.select().from(chatRooms).where(eq(chatRooms.isActive, true));
  }

  async getChatRoom(id: string): Promise<ChatRoom | undefined> {
    const [room] = await db.select().from(chatRooms).where(eq(chatRooms.id, id));
    return room;
  }

  async createChatRoom(room: InsertChatRoom, ownerId: string): Promise<ChatRoom> {
    const [newRoom] = await db
      .insert(chatRooms)
      .values({ ...room, ownerId })
      .returning();
    return newRoom;
  }

  async updateRoomUserCount(roomId: string, increment: boolean): Promise<void> {
    await db
      .update(chatRooms)
      .set({
        currentUsers: increment 
          ? sql`${chatRooms.currentUsers} + 1`
          : sql`${chatRooms.currentUsers} - 1`,
      })
      .where(eq(chatRooms.id, roomId));
  }

  // Chat message operations
  async getChatMessages(roomId: string, limit: number = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.roomId, roomId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
  }

  async createChatMessage(message: InsertChatMessage, userId: string): Promise<ChatMessage> {
    const [newMessage] = await db
      .insert(chatMessages)
      .values({ ...message, userId })
      .returning();
    return newMessage;
  }

  // Room membership operations
  async joinRoom(userId: string, roomId: string): Promise<RoomMembership> {
    // Check if user is already in room
    const [existing] = await db
      .select()
      .from(roomMemberships)
      .where(and(eq(roomMemberships.userId, userId), eq(roomMemberships.roomId, roomId)));

    if (existing) {
      // Update online status
      const [updated] = await db
        .update(roomMemberships)
        .set({ isOnline: true })
        .where(eq(roomMemberships.id, existing.id))
        .returning();
      return updated;
    }

    // Create new membership
    const [membership] = await db
      .insert(roomMemberships)
      .values({ userId, roomId })
      .returning();
    
    // Update room user count
    await this.updateRoomUserCount(roomId, true);
    
    return membership;
  }

  async leaveRoom(userId: string, roomId: string): Promise<void> {
    await db
      .update(roomMemberships)
      .set({ isOnline: false })
      .where(and(eq(roomMemberships.userId, userId), eq(roomMemberships.roomId, roomId)));
    
    // Update room user count
    await this.updateRoomUserCount(roomId, false);
  }

  async getRoomMembers(roomId: string): Promise<RoomMembership[]> {
    return await db
      .select()
      .from(roomMemberships)
      .where(and(eq(roomMemberships.roomId, roomId), eq(roomMemberships.isOnline, true)));
  }

  async updateUserOnlineStatus(userId: string, roomId: string, isOnline: boolean): Promise<void> {
    await db
      .update(roomMemberships)
      .set({ isOnline })
      .where(and(eq(roomMemberships.userId, userId), eq(roomMemberships.roomId, roomId)));
  }

  // Store operations
  async getStoreItems(category?: string): Promise<StoreItem[]> {
    let query = db.select().from(storeItems).where(eq(storeItems.isActive, true));
    
    if (category) {
      query = query.where(eq(storeItems.category, category));
    }
    
    return await query;
  }

  async getStoreItem(id: string): Promise<StoreItem | undefined> {
    const [item] = await db.select().from(storeItems).where(eq(storeItems.id, id));
    return item;
  }

  async purchaseItem(userId: string, itemId: string): Promise<UserPurchase> {
    const item = await this.getStoreItem(itemId);
    if (!item) {
      throw new Error("Item not found");
    }

    const [purchase] = await db
      .insert(userPurchases)
      .values({
        userId,
        itemId,
        purchasePrice: item.price,
      })
      .returning();

    // Deduct credits from user
    await db
      .update(users)
      .set({
        credits: sql`${users.credits} - ${item.price}`,
      })
      .where(eq(users.id, userId));

    return purchase;
  }

  async getUserPurchases(userId: string): Promise<UserPurchase[]> {
    return await db
      .select()
      .from(userPurchases)
      .where(eq(userPurchases.userId, userId))
      .orderBy(desc(userPurchases.purchasedAt));
  }

  // Feed operations
  async getFeedPosts(limit: number = 20): Promise<FeedPost[]> {
    return await db
      .select()
      .from(feedPosts)
      .orderBy(desc(feedPosts.createdAt))
      .limit(limit);
  }

  async createFeedPost(post: InsertFeedPost, userId: string): Promise<FeedPost> {
    const [newPost] = await db
      .insert(feedPosts)
      .values({ ...post, userId })
      .returning();
    return newPost;
  }

  async likeFeedPost(postId: string): Promise<void> {
    await db
      .update(feedPosts)
      .set({
        likes: sql`${feedPosts.likes} + 1`,
      })
      .where(eq(feedPosts.id, postId));
  }
}

export const storage = new DatabaseStorage();
