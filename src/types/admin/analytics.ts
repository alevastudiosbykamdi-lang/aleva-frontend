
export type AnalyticsResponse = {
  success: boolean;
  message: string;
  products: {
    total: number;
    published: number;
    draft: number;
    featured: number;
    hero: number;
    totalViews: number;
    topProducts: {
      id: string;
      name: string;
      views: number;
    }[];
  };
  carts: {
    total: number;
    active: number;
    submitted: number;
    totalValue: number;
    byStatus: Record<string, number>;
    recent: {
      id: string;
      orderNumber: string;
      status: string;
      createdAt: string;
    }[];
  };
  quotes: {
    total: number;
    totalValue: number;
    byStatus: Record<string, number>;
    recent: {
      id: string;
      referenceNumber: string;
      status: string;
      createdAt: string;
    }[];
  };
  users: {
    total: number;
    new: number;
  };
  contacts: {
    total: number;
    unread: number;
    recent: {
      id: string;
      name: string;
      createdAt: string;
    }[];
  };
  academy: {
    total: number;
    byStatus: Record<string, number>;
    byExperienceLevel: Record<string, number>;
  };
};
