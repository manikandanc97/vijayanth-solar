export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      admin_profiles: {
        Row: {
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          is_active: boolean;
          role: Database["public"]["Enums"]["admin_role"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email: string;
          full_name?: string;
          id: string;
          is_active?: boolean;
          role?: Database["public"]["Enums"]["admin_role"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          is_active?: boolean;
          role?: Database["public"]["Enums"]["admin_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_email: string | null;
          actor_id: string | null;
          created_at: string;
          id: string;
          new_data: Json | null;
          old_data: Json | null;
          record_id: string | null;
          table_name: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_email?: string | null;
          actor_id?: string | null;
          created_at?: string;
          id?: string;
          new_data?: Json | null;
          old_data?: Json | null;
          record_id?: string | null;
          table_name: string;
        };
        Update: {
          action?: string;
          actor_email?: string | null;
          actor_id?: string | null;
          created_at?: string;
          id?: string;
          new_data?: Json | null;
          old_data?: Json | null;
          record_id?: string | null;
          table_name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "admin_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      blog_categories: {
        Row: {
          created_at: string;
          description: string | null;
          display_order: number;
          id: string;
          is_visible: boolean;
          name: string;
          slug: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          display_order?: number;
          id?: string;
          is_visible?: boolean;
          name: string;
          slug: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          display_order?: number;
          id?: string;
          is_visible?: boolean;
          name?: string;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      blogs: {
        Row: {
          author_id: string | null;
          category_id: string;
          content_blocks: NonNullable<Json>;
          cover_image_id: string | null;
          created_at: string;
          excerpt: string;
          hero_image_id: string | null;
          id: string;
          is_featured: boolean;
          is_placeholder: boolean;
          published_at: string | null;
          reading_time_minutes: number;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          author_id?: string | null;
          category_id: string;
          content_blocks?: NonNullable<Json>;
          cover_image_id?: string | null;
          created_at?: string;
          excerpt?: string;
          hero_image_id?: string | null;
          id?: string;
          is_featured?: boolean;
          is_placeholder?: boolean;
          published_at?: string | null;
          reading_time_minutes?: number;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          author_id?: string | null;
          category_id?: string;
          content_blocks?: NonNullable<Json>;
          cover_image_id?: string | null;
          created_at?: string;
          excerpt?: string;
          hero_image_id?: string | null;
          id?: string;
          is_featured?: boolean;
          is_placeholder?: boolean;
          published_at?: string | null;
          reading_time_minutes?: number;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "blogs_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "admin_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "blogs_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "blog_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "blogs_cover_image_id_fkey";
            columns: ["cover_image_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "blogs_hero_image_id_fkey";
            columns: ["hero_image_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      business_features: {
        Row: {
          business_id: string;
          created_at: string;
          description: string;
          display_order: number;
          feature_group: Database["public"]["Enums"]["business_feature_group"];
          highlights: NonNullable<Json>;
          icon_name: string | null;
          id: string;
          image_id: string | null;
          is_visible: boolean;
          item_number: string | null;
          label: string | null;
          status: Database["public"]["Enums"]["content_status"];
          subtitle: string | null;
          tag: string | null;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          created_at?: string;
          description?: string;
          display_order?: number;
          feature_group: Database["public"]["Enums"]["business_feature_group"];
          highlights?: NonNullable<Json>;
          icon_name?: string | null;
          id?: string;
          image_id?: string | null;
          is_visible?: boolean;
          item_number?: string | null;
          label?: string | null;
          status?: Database["public"]["Enums"]["content_status"];
          subtitle?: string | null;
          tag?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          business_id?: string;
          created_at?: string;
          description?: string;
          display_order?: number;
          feature_group?: Database["public"]["Enums"]["business_feature_group"];
          highlights?: NonNullable<Json>;
          icon_name?: string | null;
          id?: string;
          image_id?: string | null;
          is_visible?: boolean;
          item_number?: string | null;
          label?: string | null;
          status?: Database["public"]["Enums"]["content_status"];
          subtitle?: string | null;
          tag?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_features_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "business_features_image_id_fkey";
            columns: ["image_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      businesses: {
        Row: {
          category_label: string;
          created_at: string;
          cta_href: string | null;
          cta_label: string | null;
          description: string;
          display_order: number;
          icon_name: string | null;
          id: string;
          image_id: string | null;
          is_placeholder: boolean;
          is_visible: boolean;
          page_slug: string | null;
          short_title: string;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          summary: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category_label?: string;
          created_at?: string;
          cta_href?: string | null;
          cta_label?: string | null;
          description?: string;
          display_order?: number;
          icon_name?: string | null;
          id?: string;
          image_id?: string | null;
          is_placeholder?: boolean;
          is_visible?: boolean;
          page_slug?: string | null;
          short_title: string;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          summary?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          category_label?: string;
          created_at?: string;
          cta_href?: string | null;
          cta_label?: string | null;
          description?: string;
          display_order?: number;
          icon_name?: string | null;
          id?: string;
          image_id?: string | null;
          is_placeholder?: boolean;
          is_visible?: boolean;
          page_slug?: string | null;
          short_title?: string;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          summary?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "businesses_image_id_fkey";
            columns: ["image_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      enquiries: {
        Row: {
          admin_notes: string | null;
          assigned_to: string | null;
          business_category: string;
          created_at: string;
          email: string;
          enquiry_status: Database["public"]["Enums"]["enquiry_status"];
          full_name: string;
          id: string;
          message: string;
          phone: string;
          source: Database["public"]["Enums"]["enquiry_source"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          admin_notes?: string | null;
          assigned_to?: string | null;
          business_category?: string;
          created_at?: string;
          email: string;
          enquiry_status?: Database["public"]["Enums"]["enquiry_status"];
          full_name: string;
          id?: string;
          message?: string;
          phone: string;
          source?: Database["public"]["Enums"]["enquiry_source"];
          updated_at?: string;
        };
        Update: {
          admin_notes?: string | null;
          assigned_to?: string | null;
          business_category?: string;
          created_at?: string;
          email?: string;
          enquiry_status?: Database["public"]["Enums"]["enquiry_status"];
          full_name?: string;
          id?: string;
          message?: string;
          phone?: string;
          source?: Database["public"]["Enums"]["enquiry_source"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enquiries_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "admin_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      faqs: {
        Row: {
          answer: string;
          business_id: string | null;
          created_at: string;
          display_order: number;
          id: string;
          is_placeholder: boolean;
          is_visible: boolean;
          page_id: string | null;
          question: string;
          scope: Database["public"]["Enums"]["faq_scope"];
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          answer: string;
          business_id?: string | null;
          created_at?: string;
          display_order?: number;
          id?: string;
          is_placeholder?: boolean;
          is_visible?: boolean;
          page_id?: string | null;
          question: string;
          scope?: Database["public"]["Enums"]["faq_scope"];
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Update: {
          answer?: string;
          business_id?: string | null;
          created_at?: string;
          display_order?: number;
          id?: string;
          is_placeholder?: boolean;
          is_visible?: boolean;
          page_id?: string | null;
          question?: string;
          scope?: Database["public"]["Enums"]["faq_scope"];
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "faqs_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "faqs_page_id_fkey";
            columns: ["page_id"];
            isOneToOne: false;
            referencedRelation: "pages";
            referencedColumns: ["id"];
          },
        ];
      };
      login_attempts: {
        Row: {
          created_at: string;
          id: string;
          rate_key: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          rate_key: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          rate_key?: string;
        };
        Relationships: [];
      };
      media_assets: {
        Row: {
          alt_text: string;
          bucket_id: string;
          byte_size: number;
          caption: string | null;
          created_at: string;
          file_name: string;
          height: number | null;
          id: string;
          is_illustrative: boolean;
          is_public: boolean;
          mime_type: string;
          public_url: string | null;
          storage_path: string;
          updated_at: string;
          uploaded_by: string | null;
          width: number | null;
        };
        ComputedFields: never;
        Insert: {
          alt_text?: string;
          bucket_id: string;
          byte_size?: number;
          caption?: string | null;
          created_at?: string;
          file_name: string;
          height?: number | null;
          id?: string;
          is_illustrative?: boolean;
          is_public?: boolean;
          mime_type: string;
          public_url?: string | null;
          storage_path: string;
          updated_at?: string;
          uploaded_by?: string | null;
          width?: number | null;
        };
        Update: {
          alt_text?: string;
          bucket_id?: string;
          byte_size?: number;
          caption?: string | null;
          created_at?: string;
          file_name?: string;
          height?: number | null;
          id?: string;
          is_illustrative?: boolean;
          is_public?: boolean;
          mime_type?: string;
          public_url?: string | null;
          storage_path?: string;
          updated_at?: string;
          uploaded_by?: string | null;
          width?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "media_assets_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "admin_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      navigation_items: {
        Row: {
          created_at: string;
          description: string | null;
          display_order: number;
          href: string;
          icon_name: string | null;
          id: string;
          is_external: boolean;
          is_pending_route: boolean;
          is_visible: boolean;
          label: string;
          location: Database["public"]["Enums"]["nav_location"];
          parent_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          display_order?: number;
          href: string;
          icon_name?: string | null;
          id?: string;
          is_external?: boolean;
          is_pending_route?: boolean;
          is_visible?: boolean;
          label: string;
          location?: Database["public"]["Enums"]["nav_location"];
          parent_id?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          display_order?: number;
          href?: string;
          icon_name?: string | null;
          id?: string;
          is_external?: boolean;
          is_pending_route?: boolean;
          is_visible?: boolean;
          label?: string;
          location?: Database["public"]["Enums"]["nav_location"];
          parent_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "navigation_items_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "navigation_items";
            referencedColumns: ["id"];
          },
        ];
      };
      page_sections: {
        Row: {
          content: NonNullable<Json>;
          created_at: string;
          cta_href: string | null;
          cta_label: string | null;
          description: string | null;
          display_order: number;
          eyebrow: string | null;
          heading: string | null;
          heading_accent: string | null;
          id: string;
          image_id: string | null;
          is_placeholder: boolean;
          is_visible: boolean;
          page_id: string;
          secondary_cta_href: string | null;
          secondary_cta_label: string | null;
          section_key: string;
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          content?: NonNullable<Json>;
          created_at?: string;
          cta_href?: string | null;
          cta_label?: string | null;
          description?: string | null;
          display_order?: number;
          eyebrow?: string | null;
          heading?: string | null;
          heading_accent?: string | null;
          id?: string;
          image_id?: string | null;
          is_placeholder?: boolean;
          is_visible?: boolean;
          page_id: string;
          secondary_cta_href?: string | null;
          secondary_cta_label?: string | null;
          section_key: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Update: {
          content?: NonNullable<Json>;
          created_at?: string;
          cta_href?: string | null;
          cta_label?: string | null;
          description?: string | null;
          display_order?: number;
          eyebrow?: string | null;
          heading?: string | null;
          heading_accent?: string | null;
          id?: string;
          image_id?: string | null;
          is_placeholder?: boolean;
          is_visible?: boolean;
          page_id?: string;
          secondary_cta_href?: string | null;
          secondary_cta_label?: string | null;
          section_key?: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "page_sections_image_id_fkey";
            columns: ["image_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "page_sections_page_id_fkey";
            columns: ["page_id"];
            isOneToOne: false;
            referencedRelation: "pages";
            referencedColumns: ["id"];
          },
        ];
      };
      pages: {
        Row: {
          breadcrumbs: NonNullable<Json>;
          canonical_path: string | null;
          created_at: string;
          hero_description: string | null;
          hero_eyebrow: string | null;
          hero_heading: string | null;
          hero_heading_accent: string | null;
          hero_image_id: string | null;
          id: string;
          is_placeholder: boolean;
          no_index: boolean;
          og_image_id: string | null;
          published_at: string | null;
          route_path: string;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          breadcrumbs?: NonNullable<Json>;
          canonical_path?: string | null;
          created_at?: string;
          hero_description?: string | null;
          hero_eyebrow?: string | null;
          hero_heading?: string | null;
          hero_heading_accent?: string | null;
          hero_image_id?: string | null;
          id?: string;
          is_placeholder?: boolean;
          no_index?: boolean;
          og_image_id?: string | null;
          published_at?: string | null;
          route_path: string;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          breadcrumbs?: NonNullable<Json>;
          canonical_path?: string | null;
          created_at?: string;
          hero_description?: string | null;
          hero_eyebrow?: string | null;
          hero_heading?: string | null;
          hero_heading_accent?: string | null;
          hero_image_id?: string | null;
          id?: string;
          is_placeholder?: boolean;
          no_index?: boolean;
          og_image_id?: string | null;
          published_at?: string | null;
          route_path?: string;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pages_hero_image_id_fkey";
            columns: ["hero_image_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pages_og_image_id_fkey";
            columns: ["og_image_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      project_images: {
        Row: {
          alt_text_override: string | null;
          caption: string | null;
          created_at: string;
          display_order: number;
          id: string;
          is_cover: boolean;
          media_asset_id: string;
          project_id: string;
        };
        ComputedFields: never;
        Insert: {
          alt_text_override?: string | null;
          caption?: string | null;
          created_at?: string;
          display_order?: number;
          id?: string;
          is_cover?: boolean;
          media_asset_id: string;
          project_id: string;
        };
        Update: {
          alt_text_override?: string | null;
          caption?: string | null;
          created_at?: string;
          display_order?: number;
          id?: string;
          is_cover?: boolean;
          media_asset_id?: string;
          project_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_images_media_asset_id_fkey";
            columns: ["media_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "project_images_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      projects: {
        Row: {
          business_id: string;
          capacity_kw: number | null;
          capacity_type: Database["public"]["Enums"]["capacity_type"];
          capacity_unit: Database["public"]["Enums"]["capacity_unit"];
          capacity_value: number | null;
          category_label: string;
          cover_image_id: string | null;
          created_at: string;
          display_order: number;
          href: string | null;
          icon_name: string | null;
          id: string;
          is_featured: boolean;
          is_placeholder: boolean;
          location: string;
          project_status: Database["public"]["Enums"]["project_status"];
          published_at: string | null;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          summary: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          capacity_kw?: never;
          capacity_type: Database["public"]["Enums"]["capacity_type"];
          capacity_unit?: Database["public"]["Enums"]["capacity_unit"];
          capacity_value?: number | null;
          category_label: string;
          cover_image_id?: string | null;
          created_at?: string;
          display_order?: number;
          href?: string | null;
          icon_name?: string | null;
          id?: string;
          is_featured?: boolean;
          is_placeholder?: boolean;
          location?: string;
          project_status?: Database["public"]["Enums"]["project_status"];
          published_at?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          summary?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          business_id?: string;
          capacity_kw?: never;
          capacity_type?: Database["public"]["Enums"]["capacity_type"];
          capacity_unit?: Database["public"]["Enums"]["capacity_unit"];
          capacity_value?: number | null;
          category_label?: string;
          cover_image_id?: string | null;
          created_at?: string;
          display_order?: number;
          href?: string | null;
          icon_name?: string | null;
          id?: string;
          is_featured?: boolean;
          is_placeholder?: boolean;
          location?: string;
          project_status?: Database["public"]["Enums"]["project_status"];
          published_at?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          summary?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projects_cover_image_id_fkey";
            columns: ["cover_image_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          created_at: string;
          display_order: number;
          id: string;
          is_placeholder: boolean;
          is_verified: boolean;
          is_visible: boolean;
          quote: string;
          rating: number | null;
          reviewed_at: string | null;
          reviewer_name: string;
          source_label: string;
          source_url: string | null;
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_order?: number;
          id?: string;
          is_placeholder?: boolean;
          is_verified?: boolean;
          is_visible?: boolean;
          quote: string;
          rating?: number | null;
          reviewed_at?: string | null;
          reviewer_name: string;
          source_label?: string;
          source_url?: string | null;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_order?: number;
          id?: string;
          is_placeholder?: boolean;
          is_verified?: boolean;
          is_visible?: boolean;
          quote?: string;
          rating?: number | null;
          reviewed_at?: string | null;
          reviewer_name?: string;
          source_label?: string;
          source_url?: string | null;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          address: string | null;
          brand_subtitle: string;
          company_name: string;
          created_at: string;
          default_og_media_id: string | null;
          default_seo_description: string | null;
          default_seo_title: string | null;
          description: string;
          email: string | null;
          id: number;
          is_verified: boolean;
          logo_dark_media_id: string | null;
          logo_media_id: string | null;
          map_description: string | null;
          map_directions_url: string | null;
          map_latitude: number | null;
          map_longitude: number | null;
          map_status_label: string | null;
          map_title: string | null;
          phone: string | null;
          tagline: string;
          updated_at: string;
          whatsapp_number: string | null;
          working_hours: string | null;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          brand_subtitle?: string;
          company_name: string;
          created_at?: string;
          default_og_media_id?: string | null;
          default_seo_description?: string | null;
          default_seo_title?: string | null;
          description?: string;
          email?: string | null;
          id?: number;
          is_verified?: boolean;
          logo_dark_media_id?: string | null;
          logo_media_id?: string | null;
          map_description?: string | null;
          map_directions_url?: string | null;
          map_latitude?: number | null;
          map_longitude?: number | null;
          map_status_label?: string | null;
          map_title?: string | null;
          phone?: string | null;
          tagline?: string;
          updated_at?: string;
          whatsapp_number?: string | null;
          working_hours?: string | null;
        };
        Update: {
          address?: string | null;
          brand_subtitle?: string;
          company_name?: string;
          created_at?: string;
          default_og_media_id?: string | null;
          default_seo_description?: string | null;
          default_seo_title?: string | null;
          description?: string;
          email?: string | null;
          id?: number;
          is_verified?: boolean;
          logo_dark_media_id?: string | null;
          logo_media_id?: string | null;
          map_description?: string | null;
          map_directions_url?: string | null;
          map_latitude?: number | null;
          map_longitude?: number | null;
          map_status_label?: string | null;
          map_title?: string | null;
          phone?: string | null;
          tagline?: string;
          updated_at?: string;
          whatsapp_number?: string | null;
          working_hours?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "site_settings_default_og_media_id_fkey";
            columns: ["default_og_media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "site_settings_logo_dark_media_id_fkey";
            columns: ["logo_dark_media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "site_settings_logo_media_id_fkey";
            columns: ["logo_media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      social_links: {
        Row: {
          created_at: string;
          display_order: number;
          href: string | null;
          id: string;
          is_verified: boolean;
          is_visible: boolean;
          label: string;
          platform: Database["public"]["Enums"]["social_platform"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_order?: number;
          href?: string | null;
          id?: string;
          is_verified?: boolean;
          is_visible?: boolean;
          label: string;
          platform: Database["public"]["Enums"]["social_platform"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_order?: number;
          href?: string | null;
          id?: string;
          is_verified?: boolean;
          is_visible?: boolean;
          label?: string;
          platform?: Database["public"]["Enums"]["social_platform"];
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      project_capacity_summary: {
        Row: {
          business_id: string | null;
          business_slug: string | null;
          capacity_type: Database["public"]["Enums"]["capacity_type"] | null;
          project_count: number | null;
          total_kw: number | null;
          total_mw: number | null;
          verified_capacity_count: number | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "projects_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      can_administer: { Args: Record<PropertyKey, never>; Returns: boolean };
      can_manage_content: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      has_admin_role: {
        Args: { required_roles: Database["public"]["Enums"]["admin_role"][] };
        Returns: boolean;
      };
      is_active_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_navigation_parent_visible: {
        Args: { p_parent_id: string };
        Returns: boolean;
      };
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: {
      admin_role: "editor" | "admin" | "super_admin";
      business_feature_group:
        | "solution"
        | "process_step"
        | "benefit"
        | "diagram_stage"
        | "infrastructure"
        | "flow_node"
        | "sector"
        | "highlight";
      capacity_type: "installed" | "planned";
      capacity_unit: "kW" | "MW";
      content_status: "draft" | "published" | "archived";
      enquiry_source: "website_form" | "whatsapp" | "manual";
      enquiry_status: "new" | "in_review" | "contacted" | "closed" | "spam";
      faq_scope:
        | "home"
        | "solar-plant"
        | "wind-mill"
        | "power-sales"
        | "contact"
        | "global";
      nav_location: "header" | "footer";
      project_status: "completed" | "ongoing";
      social_platform: "whatsapp" | "facebook" | "instagram" | "linkedin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      admin_role: ["editor", "admin", "super_admin"],
      business_feature_group: [
        "solution",
        "process_step",
        "benefit",
        "diagram_stage",
        "infrastructure",
        "flow_node",
        "sector",
        "highlight",
      ],
      capacity_type: ["installed", "planned"],
      capacity_unit: ["kW", "MW"],
      content_status: ["draft", "published", "archived"],
      enquiry_source: ["website_form", "whatsapp", "manual"],
      enquiry_status: ["new", "in_review", "contacted", "closed", "spam"],
      faq_scope: [
        "home",
        "solar-plant",
        "wind-mill",
        "power-sales",
        "contact",
        "global",
      ],
      nav_location: ["header", "footer"],
      project_status: ["completed", "ongoing"],
      social_platform: ["whatsapp", "facebook", "instagram", "linkedin"],
    },
  },
} as const;
