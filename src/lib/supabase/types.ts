export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      site_settings: {
        Row: {
          id: string;
          name: string;
          tagline: string;
          description: string;
          email: string;
          phone: string;
          address: string;
          instagram: string;
          facebook: string;
          pinterest: string;
          youtube: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['site_settings']['Row'], 'id' | 'updated_at'> & {
          id?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['site_settings']['Insert']>;
      };
      services: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string;
          image: string;
          starting_price: number;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['services']['Insert']>;
      };
      packages: {
        Row: {
          id: string;
          service_id: string;
          name: string;
          service_label: string;
          price: number;
          features: string[];
          is_popular: boolean;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['packages']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['packages']['Insert']>;
      };
      portfolio_images: {
        Row: {
          id: string;
          src: string;
          alt: string;
          category: string;
          width: number;
          height: number;
          sort_order: number;
          is_featured: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['portfolio_images']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['portfolio_images']['Insert']>;
      };
      testimonials: {
        Row: {
          id: string;
          name: string;
          role: string;
          content: string;
          image: string;
          rating: number;
          is_featured: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['testimonials']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['testimonials']['Insert']>;
      };
      blog_posts: {
        Row: {
          id: string;
          slug: string;
          title: string;
          excerpt: string;
          content: string;
          image: string;
          category: string;
          tags: string[];
          read_time: string;
          status: 'draft' | 'published';
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['blog_posts']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['blog_posts']['Insert']>;
      };
      bookings: {
        Row: {
          id: string;
          service: string;
          date: string;
          time_slot: string;
          package_name: string;
          name: string;
          email: string;
          phone: string;
          event_location: string;
          budget: string;
          notes: string;
          status: 'inquiry' | 'confirmed' | 'deposit_paid' | 'completed' | 'cancelled';
          total_amount: number | null;
          deposit_amount: number | null;
          deposit_paid_at: string | null;
          balance_amount: number | null;
          balance_paid_at: string | null;
          stripe_customer_id: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['bookings']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['bookings']['Insert']>;
      };
      inquiries: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string;
          subject: string;
          message: string;
          status: 'new' | 'responded' | 'closed';
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['inquiries']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['inquiries']['Insert']>;
      };
      print_products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          image: string;
          is_active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['print_products']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['print_products']['Insert']>;
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          size: string;
          price: number;
          sort_order: number;
        };
        Insert: Omit<Database['public']['Tables']['product_variants']['Row'], 'id'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['product_variants']['Insert']>;
      };
      newsletter_subscribers: {
        Row: {
          id: string;
          email: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['newsletter_subscribers']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['newsletter_subscribers']['Insert']>;
      };
      // Gallery tables (Phase 2)
      galleries: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string;
          cover_image: string | null;
          client_name: string;
          client_email: string;
          password: string | null;
          status: 'draft' | 'published' | 'delivered' | 'archived';
          event_date: string | null;
          expires_at: string | null;
          allow_downloads: boolean;
          allow_favorites: boolean;
          photo_count: number;
          total_size_bytes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['galleries']['Row'], 'id' | 'created_at' | 'updated_at' | 'photo_count' | 'total_size_bytes'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
          photo_count?: number;
          total_size_bytes?: number;
        };
        Update: Partial<Database['public']['Tables']['galleries']['Insert']>;
      };
      gallery_photos: {
        Row: {
          id: string;
          gallery_id: string;
          storage_path: string;
          thumbnail_path: string | null;
          original_filename: string;
          file_size: number;
          width: number;
          height: number;
          blurhash: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['gallery_photos']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['gallery_photos']['Insert']>;
      };
      gallery_favorites: {
        Row: {
          id: string;
          gallery_id: string;
          photo_id: string;
          client_identifier: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['gallery_favorites']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['gallery_favorites']['Insert']>;
      };
      gallery_activity: {
        Row: {
          id: string;
          gallery_id: string;
          action: 'viewed' | 'favorited' | 'unfavorited' | 'downloaded' | 'downloaded_all';
          photo_id: string | null;
          client_identifier: string;
          ip_address: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['gallery_activity']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['gallery_activity']['Insert']>;
      };
      // Phase 3-5 tables
      payments: {
        Row: {
          id: string;
          stripe_payment_intent_id: string | null;
          stripe_checkout_session_id: string | null;
          amount: number;
          currency: string;
          status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';
          payment_type: 'booking_deposit' | 'booking_balance' | 'print_order' | 'gallery_upgrade';
          booking_id: string | null;
          order_id: string | null;
          customer_email: string;
          customer_name: string;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['payments']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['payments']['Insert']>;
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          customer_email: string;
          customer_name: string;
          customer_phone: string;
          shipping_address: Json;
          subtotal: number;
          shipping: number;
          tax: number;
          total: number;
          status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
          tracking_number: string | null;
          tracking_url: string | null;
          notes: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['orders']['Row'], 'id' | 'created_at' | 'updated_at' | 'order_number'> & {
          id?: string;
          order_number?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['orders']['Insert']>;
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          variant_id: string | null;
          product_name: string;
          variant_size: string;
          quantity: number;
          unit_price: number;
          total_price: number;
          image_url: string | null;
          gallery_photo_id: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['order_items']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['order_items']['Insert']>;
      };
      analytics_events: {
        Row: {
          id: string;
          event_type: string;
          page_path: string;
          referrer: string;
          user_agent: string;
          ip_address: string | null;
          session_id: string;
          metadata: Json;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['analytics_events']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['analytics_events']['Insert']>;
      };
      daily_stats: {
        Row: {
          id: string;
          date: string;
          page_views: number;
          unique_visitors: number;
          bookings_started: number;
          bookings_completed: number;
          orders_placed: number;
          revenue: number;
          gallery_views: number;
          gallery_downloads: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['daily_stats']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['daily_stats']['Insert']>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      booking_status: 'inquiry' | 'confirmed' | 'deposit_paid' | 'completed' | 'cancelled';
      post_status: 'draft' | 'published';
      inquiry_status: 'new' | 'responded' | 'closed';
      payment_status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';
      payment_type: 'booking_deposit' | 'booking_balance' | 'print_order' | 'gallery_upgrade';
      order_status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
      gallery_status: 'draft' | 'published' | 'delivered' | 'archived';
    };
  };
}

// Helper types for easy access
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
