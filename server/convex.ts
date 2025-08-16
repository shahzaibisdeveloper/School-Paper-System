import { ConvexHttpClient } from "convex/browser";

const CONVEX_URL = process.env.CONVEX_DEPLOYMENT_URL || "https://glorious-mammoth-968.convex.cloud";

export const convexClient = new ConvexHttpClient(CONVEX_URL);

export class ConvexService {
  private client: ConvexHttpClient;

  constructor() {
    this.client = convexClient;
  }

  async query(functionName: string, args?: any) {
    try {
      return await this.client.query(functionName as any, args);
    } catch (error) {
      console.error(`Convex query error for ${functionName}:`, error);
      throw error;
    }
  }

  async mutation(functionName: string, args?: any) {
    try {
      return await this.client.mutation(functionName as any, args);
    } catch (error) {
      console.error(`Convex mutation error for ${functionName}:`, error);
      throw error;
    }
  }

  async action(functionName: string, args?: any) {
    try {
      return await this.client.action(functionName as any, args);
    } catch (error) {
      console.error(`Convex action error for ${functionName}:`, error);
      throw error;
    }
  }
}

export const convexService = new ConvexService();
