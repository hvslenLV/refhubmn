export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      affiliates: {
        Row: {
          campaign_id: string
          code: string
          created_at: string
          email: string
          id: string
          name: string
          payout_note: string
          portal_token: string
          user_id: string | null
        }
        Insert: {
          campaign_id: string
          code?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          payout_note?: string
          portal_token?: string
          user_id?: string | null
        }
        Update: {
          campaign_id?: string
          code?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          payout_note?: string
          portal_token?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliates_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliates_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          active: boolean
          commission_type: string
          commission_value: number
          cookie_days: number
          created_at: string
          dest_url: string
          id: string
          name: string
          org_id: string
          slug: string
          tracking_key: string
        }
        Insert: {
          active?: boolean
          commission_type?: string
          commission_value?: number
          cookie_days?: number
          created_at?: string
          dest_url: string
          id?: string
          name: string
          org_id: string
          slug: string
          tracking_key?: string
        }
        Update: {
          active?: boolean
          commission_type?: string
          commission_value?: number
          cookie_days?: number
          created_at?: string
          dest_url?: string
          id?: string
          name?: string
          org_id?: string
          slug?: string
          tracking_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      clicks: {
        Row: {
          affiliate_id: string
          created_at: string
          id: string
          referrer: string | null
          ua: string | null
        }
        Insert: {
          affiliate_id: string
          created_at?: string
          id?: string
          referrer?: string | null
          ua?: string | null
        }
        Update: {
          affiliate_id?: string
          created_at?: string
          id?: string
          referrer?: string | null
          ua?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clicks_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_admin_reviews: {
        Row: {
          action: string
          campaign_id: string | null
          created_at: string
          created_by: string
          funding_id: string | null
          id: string
          note: string
          payout_id: string | null
          submission_id: string | null
        }
        Insert: {
          action: string
          campaign_id?: string | null
          created_at?: string
          created_by: string
          funding_id?: string | null
          id?: string
          note?: string
          payout_id?: string | null
          submission_id?: string | null
        }
        Update: {
          action?: string
          campaign_id?: string | null
          created_at?: string
          created_by?: string
          funding_id?: string | null
          id?: string
          note?: string
          payout_id?: string | null
          submission_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clipping_admin_reviews_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "clipping_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_admin_reviews_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_admin_reviews_funding_id_fkey"
            columns: ["funding_id"]
            isOneToOne: false
            referencedRelation: "clipping_funding_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_admin_reviews_payout_id_fkey"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "clipping_payouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_admin_reviews_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "clipping_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_budget_alerts: {
        Row: {
          campaign_id: string
          created_at: string
          level: string
        }
        Insert: {
          campaign_id: string
          created_at?: string
          level: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          level?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_budget_alerts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "clipping_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_budget_transactions: {
        Row: {
          amount: number
          campaign_id: string | null
          created_at: string
          created_by: string
          id: string
          kind: string
          reference_id: string
          user_id: string
        }
        Insert: {
          amount: number
          campaign_id?: string | null
          created_at?: string
          created_by: string
          id?: string
          kind: string
          reference_id: string
          user_id: string
        }
        Update: {
          amount?: number
          campaign_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          reference_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_budget_transactions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "clipping_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_budget_transactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_budget_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_campaign_members: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_campaign_members_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "clipping_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_campaign_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_campaigns: {
        Row: {
          brand_name: string
          budget: number
          cpa_rate: number
          cpm_rate: number
          created_at: string
          created_by: string
          description: string
          ends_at: string
          forbidden_content: string
          hashtags: string
          id: string
          instructions: string
          max_clippers: number
          max_total_payout: number
          max_video_payout: number
          min_views: number
          payment_model: string
          platforms: string[]
          review_note: string
          source_path: string
          source_url: string
          starts_at: string
          status: string
          thumbnail_path: string
          title: string
          updated_at: string
        }
        Insert: {
          brand_name: string
          budget: number
          cpa_rate?: number
          cpm_rate?: number
          created_at?: string
          created_by: string
          description?: string
          ends_at: string
          forbidden_content?: string
          hashtags?: string
          id?: string
          instructions?: string
          max_clippers?: number
          max_total_payout: number
          max_video_payout: number
          min_views?: number
          payment_model: string
          platforms?: string[]
          review_note?: string
          source_path?: string
          source_url?: string
          starts_at: string
          status?: string
          thumbnail_path?: string
          title: string
          updated_at?: string
        }
        Update: {
          brand_name?: string
          budget?: number
          cpa_rate?: number
          cpm_rate?: number
          created_at?: string
          created_by?: string
          description?: string
          ends_at?: string
          forbidden_content?: string
          hashtags?: string
          id?: string
          instructions?: string
          max_clippers?: number
          max_total_payout?: number
          max_video_payout?: number
          min_views?: number
          payment_model?: string
          platforms?: string[]
          review_note?: string
          source_path?: string
          source_url?: string
          starts_at?: string
          status?: string
          thumbnail_path?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_campaigns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_earnings: {
        Row: {
          amount: number
          batch_id: string
          campaign_id: string
          created_at: string
          created_by: string
          gross_spend: number
          id: string
          platform_fee: number
          submission_id: string
          user_id: string
        }
        Insert: {
          amount: number
          batch_id: string
          campaign_id: string
          created_at?: string
          created_by: string
          gross_spend: number
          id?: string
          platform_fee: number
          submission_id: string
          user_id: string
        }
        Update: {
          amount?: number
          batch_id?: string
          campaign_id?: string
          created_at?: string
          created_by?: string
          gross_spend?: number
          id?: string
          platform_fee?: number
          submission_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_earnings_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: true
            referencedRelation: "clipping_view_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_earnings_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "clipping_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_earnings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_earnings_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "clipping_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_earnings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_funding_requests: {
        Row: {
          account_holder: string
          amount: number
          bank_account: string
          bank_name: string
          campaign_id: string
          created_at: string
          id: string
          kind: string
          reference: string
          review_note: string
          reviewed_by: string | null
          status: string
          user_id: string
          wire_intent_id: string | null
        }
        Insert: {
          account_holder?: string
          amount: number
          bank_account?: string
          bank_name?: string
          campaign_id: string
          created_at?: string
          id?: string
          kind: string
          reference: string
          review_note?: string
          reviewed_by?: string | null
          status?: string
          user_id: string
          wire_intent_id?: string | null
        }
        Update: {
          account_holder?: string
          amount?: number
          bank_account?: string
          bank_name?: string
          campaign_id?: string
          created_at?: string
          id?: string
          kind?: string
          reference?: string
          review_note?: string
          reviewed_by?: string | null
          status?: string
          user_id?: string
          wire_intent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clipping_funding_requests_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "clipping_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_funding_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_funding_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_payouts: {
        Row: {
          account_holder: string
          amount: number
          bank_account: string
          bank_name: string
          created_at: string
          created_by: string
          id: string
          paid_at: string | null
          payment_reference: string
          review_note: string
          reviewed_by: string | null
          status: string
          user_id: string
        }
        Insert: {
          account_holder: string
          amount: number
          bank_account: string
          bank_name: string
          created_at?: string
          created_by: string
          id?: string
          paid_at?: string | null
          payment_reference?: string
          review_note?: string
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          account_holder?: string
          amount?: number
          bank_account?: string
          bank_name?: string
          created_at?: string
          created_by?: string
          id?: string
          paid_at?: string | null
          payment_reference?: string
          review_note?: string
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_payouts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_payouts_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_payouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_submissions: {
        Row: {
          campaign_id: string
          caption: string
          claimed_views: number
          created_at: string
          created_by: string
          evidence_path: string
          fraud_flag: boolean
          id: string
          notes: string
          platform: string
          published_at: string
          review_note: string
          status: string
          updated_at: string
          verified_conversions: number
          verified_views: number
          video_url: string
        }
        Insert: {
          campaign_id: string
          caption?: string
          claimed_views?: number
          created_at?: string
          created_by: string
          evidence_path?: string
          fraud_flag?: boolean
          id?: string
          notes?: string
          platform: string
          published_at: string
          review_note?: string
          status?: string
          updated_at?: string
          verified_conversions?: number
          verified_views?: number
          video_url: string
        }
        Update: {
          campaign_id?: string
          caption?: string
          claimed_views?: number
          created_at?: string
          created_by?: string
          evidence_path?: string
          fraud_flag?: boolean
          id?: string
          notes?: string
          platform?: string
          published_at?: string
          review_note?: string
          status?: string
          updated_at?: string
          verified_conversions?: number
          verified_views?: number
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_submissions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "clipping_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_submissions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_user_roles: {
        Row: {
          created_at: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clipping_view_logs: {
        Row: {
          batch_key: string
          campaign_id: string
          created_at: string
          created_by: string
          delta_conversions: number
          delta_views: number
          evidence: string
          id: string
          submission_id: string
          total_conversions: number
          total_views: number
          user_id: string
        }
        Insert: {
          batch_key: string
          campaign_id: string
          created_at?: string
          created_by: string
          delta_conversions: number
          delta_views: number
          evidence: string
          id?: string
          submission_id: string
          total_conversions: number
          total_views: number
          user_id: string
        }
        Update: {
          batch_key?: string
          campaign_id?: string
          created_at?: string
          created_by?: string
          delta_conversions?: number
          delta_views?: number
          evidence?: string
          id?: string
          submission_id?: string
          total_conversions?: number
          total_views?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_view_logs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "clipping_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_view_logs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_view_logs_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "clipping_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clipping_view_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversions: {
        Row: {
          affiliate_id: string
          commission: number
          created_at: string
          id: string
          order_id: string
          revenue: number
          status: string
        }
        Insert: {
          affiliate_id: string
          commission: number
          created_at?: string
          id?: string
          order_id: string
          revenue: number
          status?: string
        }
        Update: {
          affiliate_id?: string
          commission?: number
          created_at?: string
          id?: string
          order_id?: string
          revenue?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      orgs: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
          plan: string
        }
        Insert: {
          created_at?: string
          id?: string
          name?: string
          owner_id: string
          plan?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          plan?: string
        }
        Relationships: [
          {
            foreignKeyName: "orgs_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_requests: {
        Row: {
          amount: number
          created_at: string
          id: string
          org_id: string
          payer_note: string
          plan: string
          reviewed_at: string | null
          status: string
          user_id: string
          wire_intent_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          org_id: string
          payer_note?: string
          plan: string
          reviewed_at?: string | null
          status?: string
          user_id: string
          wire_intent_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          org_id?: string
          payer_note?: string
          plan?: string
          reviewed_at?: string | null
          status?: string
          user_id?: string
          wire_intent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_requests_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      payouts: {
        Row: {
          affiliate_id: string
          amount: number
          created_at: string
          id: string
          paid_at: string | null
          period: string
          status: string
        }
        Insert: {
          affiliate_id: string
          amount: number
          created_at?: string
          id?: string
          paid_at?: string | null
          period: string
          status?: string
        }
        Update: {
          affiliate_id?: string
          amount?: number
          created_at?: string
          id?: string
          paid_at?: string | null
          period?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payouts_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_holder: string
          avatar_url: string | null
          bank_account: string
          bank_name: string
          display_name: string
          id: string
          phone: string
        }
        Insert: {
          account_holder?: string
          avatar_url?: string | null
          bank_account?: string
          bank_name?: string
          display_name?: string
          id: string
          phone?: string
        }
        Update: {
          account_holder?: string
          avatar_url?: string | null
          bank_account?: string
          bank_name?: string
          display_name?: string
          id?: string
          phone?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: string
          user_id: string
        }
        Insert: {
          role?: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_manual_conversion: {
        Args: { p_affiliate: string; p_order: string; p_revenue: number }
        Returns: string
      }
      admin_payment_list: { Args: never; Returns: Json }
      campaign_marketplace: {
        Args: never
        Returns: {
          commission_type: string
          commission_value: number
          cookie_days: number
          created_at: string
          dest_url: string
          id: string
          joined: boolean
          name: string
          org_name: string
        }[]
      }
      clipping_action: {
        Args: { p_action: string; p_payload?: Json }
        Returns: Json
      }
      clipping_action_secure: {
        Args: { p_action: string; p_payload?: Json }
        Returns: Json
      }
      clipping_balance: { Args: { p_campaign: string }; Returns: number }
      clipping_budget_alert: { Args: { p_campaign: string }; Returns: Json }
      clipping_media_access: { Args: { p_path: string }; Returns: boolean }
      clipping_member: { Args: { p_id: string }; Returns: boolean }
      clipping_owns: { Args: { p_id: string }; Returns: boolean }
      clipping_snapshot: { Args: never; Returns: Json }
      clipping_wire_attach: {
        Args: { p_id: string; p_intent: string }
        Returns: undefined
      }
      clipping_wire_mark_paid: {
        Args: { p_amount: number; p_intent: string }
        Returns: boolean
      }
      create_payouts: { Args: { p_period: string }; Returns: number }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      join_campaign: { Args: { p_campaign: string }; Returns: string }
      log_click: {
        Args: { p_code: string; p_referrer?: string; p_ua?: string }
        Returns: string
      }
      mark_payout_paid: { Args: { p_id: string }; Returns: undefined }
      onboard_account: { Args: { p_role?: string }; Returns: undefined }
      org_partner_accounts: {
        Args: never
        Returns: {
          account_holder: string
          affiliate_id: string
          bank_account: string
          bank_name: string
          phone: string
        }[]
      }
      owns_org: { Args: { p_org: string }; Returns: boolean }
      partner_stats: { Args: { p_token: string }; Returns: Json }
      record_conversion: {
        Args: {
          p_code: string
          p_key: string
          p_order: string
          p_revenue: number
        }
        Returns: string
      }
      review_conversion: {
        Args: { p_id: string; p_status: string }
        Returns: undefined
      }
      review_payment: {
        Args: { p_id: string; p_status: string }
        Returns: undefined
      }
      submit_payment: {
        Args: { p_note: string; p_plan: string }
        Returns: string
      }
      wire_attach: {
        Args: { p_id: string; p_intent: string }
        Returns: undefined
      }
      wire_mark_paid: {
        Args: { p_amount: number; p_intent: string }
        Returns: boolean
      }
      workspace_stats: { Args: never; Returns: Json }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
