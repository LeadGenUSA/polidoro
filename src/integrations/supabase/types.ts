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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      blog_posts: {
        Row: {
          content: string
          created_at: string
          faqs: Json | null
          featured_image_url: string | null
          id: string
          meta_description: string | null
          published_at: string | null
          slug: string
          status: Database["public"]["Enums"]["blog_post_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          faqs?: Json | null
          featured_image_url?: string | null
          id?: string
          meta_description?: string | null
          published_at?: string | null
          slug: string
          status?: Database["public"]["Enums"]["blog_post_status"]
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          faqs?: Json | null
          featured_image_url?: string | null
          id?: string
          meta_description?: string | null
          published_at?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["blog_post_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      blog_settings: {
        Row: {
          generation_frequency: Database["public"]["Enums"]["blog_generation_frequency"]
          id: string
          last_generated_at: string | null
          next_topic: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          generation_frequency?: Database["public"]["Enums"]["blog_generation_frequency"]
          id?: string
          last_generated_at?: string | null
          next_topic?: string | null
          updated_at?: string
        }
        Update: {
          generation_frequency?: Database["public"]["Enums"]["blog_generation_frequency"]
          id?: string
          last_generated_at?: string | null
          next_topic?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      blog_topic_queue: {
        Row: {
          created_at: string
          id: string
          queue_order: number
          status: Database["public"]["Enums"]["topic_queue_status"]
          topic: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          queue_order?: number
          status?: Database["public"]["Enums"]["topic_queue_status"]
          topic: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          queue_order?: number
          status?: Database["public"]["Enums"]["topic_queue_status"]
          topic?: string
          used_at?: string | null
        }
        Relationships: []
      }
      estimate_submissions: {
        Row: {
          baseboard: string | null
          boiler_access: string | null
          boiler_size: string | null
          boiler_types: string[] | null
          buried_price_additional: string | null
          buried_tank_size: string[] | null
          chimney_lined_notes: string | null
          cost_of_job: string | null
          created_at: string
          customer: string
          customer_responsible_for_tank: string | null
          email: string
          existing_chimney_lined: string | null
          exterior_275_removal: string | null
          exterior_price_additional: string | null
          gas_in_house: string | null
          gas_needed_for: string[] | null
          gas_notes: string | null
          id: string
          interior_price_additional: string | null
          interior_tank_behind_wall: string | null
          interior_tank_removed: string | null
          meter_location: string | null
          number_of_zones: string | null
          photos: string[] | null
          pump_and_foam: string | null
          status: Database["public"]["Enums"]["submission_status"]
          steam_system: string | null
          tank_notes: string | null
          tank_sand: string | null
          thermostats_included: string | null
          vent_location: string | null
          vent_location_notes: string | null
          zone_size: string | null
        }
        ComputedFields: never
        Insert: {
          baseboard?: string | null
          boiler_access?: string | null
          boiler_size?: string | null
          boiler_types?: string[] | null
          buried_price_additional?: string | null
          buried_tank_size?: string[] | null
          chimney_lined_notes?: string | null
          cost_of_job?: string | null
          created_at?: string
          customer: string
          customer_responsible_for_tank?: string | null
          email: string
          existing_chimney_lined?: string | null
          exterior_275_removal?: string | null
          exterior_price_additional?: string | null
          gas_in_house?: string | null
          gas_needed_for?: string[] | null
          gas_notes?: string | null
          id?: string
          interior_price_additional?: string | null
          interior_tank_behind_wall?: string | null
          interior_tank_removed?: string | null
          meter_location?: string | null
          number_of_zones?: string | null
          photos?: string[] | null
          pump_and_foam?: string | null
          status?: Database["public"]["Enums"]["submission_status"]
          steam_system?: string | null
          tank_notes?: string | null
          tank_sand?: string | null
          thermostats_included?: string | null
          vent_location?: string | null
          vent_location_notes?: string | null
          zone_size?: string | null
        }
        Update: {
          baseboard?: string | null
          boiler_access?: string | null
          boiler_size?: string | null
          boiler_types?: string[] | null
          buried_price_additional?: string | null
          buried_tank_size?: string[] | null
          chimney_lined_notes?: string | null
          cost_of_job?: string | null
          created_at?: string
          customer?: string
          customer_responsible_for_tank?: string | null
          email?: string
          existing_chimney_lined?: string | null
          exterior_275_removal?: string | null
          exterior_price_additional?: string | null
          gas_in_house?: string | null
          gas_needed_for?: string[] | null
          gas_notes?: string | null
          id?: string
          interior_price_additional?: string | null
          interior_tank_behind_wall?: string | null
          interior_tank_removed?: string | null
          meter_location?: string | null
          number_of_zones?: string | null
          photos?: string[] | null
          pump_and_foam?: string | null
          status?: Database["public"]["Enums"]["submission_status"]
          steam_system?: string | null
          tank_notes?: string | null
          tank_sand?: string | null
          thermostats_included?: string | null
          vent_location?: string | null
          vent_location_notes?: string | null
          zone_size?: string | null
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          caption: string | null
          created_at: string
          description: string | null
          display_order: number
          id: string
          image_url: string
          is_active: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      membership_agreement_documents: {
        Row: {
          created_at: string
          enrollment_id: string
          id: string
          sha256: string
          stage: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enrollment_id: string
          id?: string
          sha256: string
          stage: string
          storage_path: string
        }
        Update: {
          created_at?: string
          enrollment_id?: string
          id?: string
          sha256?: string
          stage?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_agreement_documents_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "membership_enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_email_deliveries: {
        Row: {
          attempted_at: string | null
          created_at: string
          enrollment_id: string
          id: string
          kind: string
          payload: NonNullable<Json>
          provider_id: string | null
          recipient: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string | null
          created_at?: string
          enrollment_id: string
          id?: string
          kind: string
          payload: NonNullable<Json>
          provider_id?: string | null
          recipient: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempted_at?: string | null
          created_at?: string
          enrollment_id?: string
          id?: string
          kind?: string
          payload?: NonNullable<Json>
          provider_id?: string | null
          recipient?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_email_deliveries_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "membership_enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_enrollments: {
        Row: {
          access_expires_at: string
          access_token_hash: string
          agreement_version: string
          cancel_at_period_end: boolean
          checkout_ready: boolean
          created_at: string
          customer_name: string
          customer_signature: Json | null
          customer_signed_at: string | null
          email: string
          environment: string
          equipment_model: string | null
          id: string
          installation_free_year: boolean
          payment_status: string
          phone: string | null
          renewal_at: string | null
          representative_signature: Json | null
          representative_signed_at: string | null
          representative_user_id: string | null
          serial_number: string | null
          service_address: string
          stripe_customer_id: string | null
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_expires_at: string
          access_token_hash: string
          agreement_version?: string
          cancel_at_period_end?: boolean
          checkout_ready?: boolean
          created_at?: string
          customer_name: string
          customer_signature?: Json | null
          customer_signed_at?: string | null
          email: string
          environment: string
          equipment_model?: string | null
          id?: string
          installation_free_year?: boolean
          payment_status?: string
          phone?: string | null
          renewal_at?: string | null
          representative_signature?: Json | null
          representative_signed_at?: string | null
          representative_user_id?: string | null
          serial_number?: string | null
          service_address: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          updated_at?: string
        }
        Update: {
          access_expires_at?: string
          access_token_hash?: string
          agreement_version?: string
          cancel_at_period_end?: boolean
          checkout_ready?: boolean
          created_at?: string
          customer_name?: string
          customer_signature?: Json | null
          customer_signed_at?: string | null
          email?: string
          environment?: string
          equipment_model?: string | null
          id?: string
          installation_free_year?: boolean
          payment_status?: string
          phone?: string | null
          renewal_at?: string | null
          representative_signature?: Json | null
          representative_signed_at?: string | null
          representative_user_id?: string | null
          serial_number?: string | null
          service_address?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      membership_installation_invites: {
        Row: {
          created_at: string
          created_by: string
          email: string
          enrollment_id: string | null
          environment: string
          expires_at: string
          id: string
          service_address: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          email: string
          enrollment_id?: string | null
          environment: string
          expires_at: string
          id?: string
          service_address: string
          token_hash: string
        }
        Update: {
          created_at?: string
          created_by?: string
          email?: string
          enrollment_id?: string | null
          environment?: string
          expires_at?: string
          id?: string
          service_address?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_installation_invites_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "membership_enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          amount_paid: number | null
          created_at: string
          customer_name: string
          email: string | null
          equipment_model: string | null
          id: string
          notes: string | null
          payment_method: string | null
          phone: string | null
          renewal_date: string | null
          serial_number: string | null
          service_address: string | null
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number | null
          created_at?: string
          customer_name: string
          email?: string | null
          equipment_model?: string | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          phone?: string | null
          renewal_date?: string | null
          serial_number?: string | null
          service_address?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          amount_paid?: number | null
          created_at?: string
          customer_name?: string
          email?: string | null
          equipment_model?: string | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          phone?: string | null
          renewal_date?: string | null
          serial_number?: string | null
          service_address?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          author_name: string
          author_photo_url: string | null
          category: string | null
          created_at: string
          google_review_id: string | null
          id: string
          location: string | null
          rating: number
          rejected_reason: string | null
          review_date: string | null
          source: Database["public"]["Enums"]["review_source"]
          status: Database["public"]["Enums"]["review_status"]
          text: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          author_name: string
          author_photo_url?: string | null
          category?: string | null
          created_at?: string
          google_review_id?: string | null
          id?: string
          location?: string | null
          rating: number
          rejected_reason?: string | null
          review_date?: string | null
          source?: Database["public"]["Enums"]["review_source"]
          status?: Database["public"]["Enums"]["review_status"]
          text: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          author_name?: string
          author_photo_url?: string | null
          category?: string | null
          created_at?: string
          google_review_id?: string | null
          id?: string
          location?: string | null
          rating?: number
          rejected_reason?: string | null
          review_date?: string | null
          source?: Database["public"]["Enums"]["review_source"]
          status?: Database["public"]["Enums"]["review_status"]
          text?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      slideshow_items: {
        Row: {
          alt_text: string | null
          created_at: string
          display_order: number
          duration_seconds: number
          file_url: string
          id: string
          is_active: boolean
          is_default_first: boolean
          link_url: string | null
          overlay_text: string | null
          overlay_title: string | null
          show_volume_controls: boolean
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          duration_seconds?: number
          file_url: string
          id?: string
          is_active?: boolean
          is_default_first?: boolean
          link_url?: string | null
          overlay_text?: string | null
          overlay_title?: string | null
          show_volume_controls?: boolean
          type: string
          updated_at?: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          duration_seconds?: number
          file_url?: string
          id?: string
          is_active?: boolean
          is_default_first?: boolean
          link_url?: string | null
          overlay_text?: string | null
          overlay_title?: string | null
          show_volume_controls?: boolean
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      survey_submissions: {
        Row: {
          additional_comments: string | null
          areas_to_improve: string | null
          comfortable_with_tech: string | null
          communication: string | null
          consider_installation: string | null
          created_at: string
          customer_name: string
          email: string
          estimate_overpriced: string | null
          id: string
          overall_satisfaction: string | null
          phone: string | null
          professionalism: string | null
          quality_of_work: string | null
          satisfied_with_recommendation: string | null
          service_date: string | null
          status: Database["public"]["Enums"]["submission_status"]
          technician_name: string | null
          timeliness: string | null
          use_again: string | null
          value_for_money: string | null
          were_we_professional: string | null
          what_did_well: string | null
          would_recommend: string | null
        }
        ComputedFields: never
        Insert: {
          additional_comments?: string | null
          areas_to_improve?: string | null
          comfortable_with_tech?: string | null
          communication?: string | null
          consider_installation?: string | null
          created_at?: string
          customer_name: string
          email: string
          estimate_overpriced?: string | null
          id?: string
          overall_satisfaction?: string | null
          phone?: string | null
          professionalism?: string | null
          quality_of_work?: string | null
          satisfied_with_recommendation?: string | null
          service_date?: string | null
          status?: Database["public"]["Enums"]["submission_status"]
          technician_name?: string | null
          timeliness?: string | null
          use_again?: string | null
          value_for_money?: string | null
          were_we_professional?: string | null
          what_did_well?: string | null
          would_recommend?: string | null
        }
        Update: {
          additional_comments?: string | null
          areas_to_improve?: string | null
          comfortable_with_tech?: string | null
          communication?: string | null
          consider_installation?: string | null
          created_at?: string
          customer_name?: string
          email?: string
          estimate_overpriced?: string | null
          id?: string
          overall_satisfaction?: string | null
          phone?: string | null
          professionalism?: string | null
          quality_of_work?: string | null
          satisfied_with_recommendation?: string | null
          service_date?: string | null
          status?: Database["public"]["Enums"]["submission_status"]
          technician_name?: string | null
          timeliness?: string | null
          use_again?: string | null
          value_for_money?: string | null
          were_we_professional?: string | null
          what_did_well?: string | null
          would_recommend?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      work_order_submissions: {
        Row: {
          apt_number: string | null
          billing_status: string | null
          boiler_type: string | null
          calendar_info: string | null
          created_at: string
          customer_name: string | null
          email: string | null
          email_to: string | null
          error_code: string | null
          extra_fields: Json | null
          hours_on_job: string | null
          id: string
          job_completed: string | null
          job_date: string | null
          job_description: string | null
          make_model: string | null
          parts_under_warranty: string | null
          payment_method: string | null
          phone: string | null
          photos: string[] | null
          recommendations: string | null
          rga_navien_tech: string | null
          serial_number: string | null
          status: Database["public"]["Enums"]["submission_status"]
          street_address: string | null
          tech_on_job: string | null
          total_charges: string | null
          water_sampling_ph: string | null
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          apt_number?: string | null
          billing_status?: string | null
          boiler_type?: string | null
          calendar_info?: string | null
          created_at?: string
          customer_name?: string | null
          email?: string | null
          email_to?: string | null
          error_code?: string | null
          extra_fields?: Json | null
          hours_on_job?: string | null
          id?: string
          job_completed?: string | null
          job_date?: string | null
          job_description?: string | null
          make_model?: string | null
          parts_under_warranty?: string | null
          payment_method?: string | null
          phone?: string | null
          photos?: string[] | null
          recommendations?: string | null
          rga_navien_tech?: string | null
          serial_number?: string | null
          status?: Database["public"]["Enums"]["submission_status"]
          street_address?: string | null
          tech_on_job?: string | null
          total_charges?: string | null
          water_sampling_ph?: string | null
          zip_code?: string | null
        }
        Update: {
          apt_number?: string | null
          billing_status?: string | null
          boiler_type?: string | null
          calendar_info?: string | null
          created_at?: string
          customer_name?: string | null
          email?: string | null
          email_to?: string | null
          error_code?: string | null
          extra_fields?: Json | null
          hours_on_job?: string | null
          id?: string
          job_completed?: string | null
          job_date?: string | null
          job_description?: string | null
          make_model?: string | null
          parts_under_warranty?: string | null
          payment_method?: string | null
          phone?: string | null
          photos?: string[] | null
          recommendations?: string | null
          rga_navien_tech?: string | null
          serial_number?: string | null
          status?: Database["public"]["Enums"]["submission_status"]
          street_address?: string | null
          tech_on_job?: string | null
          total_charges?: string | null
          water_sampling_ph?: string | null
          zip_code?: string | null
        }
        Relationships: []
      }
      youtube_videos: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          duration: string | null
          id: string
          is_active: boolean
          published_at: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          view_count: string | null
          youtube_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean
          published_at?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          view_count?: string | null
          youtube_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean
          published_at?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          view_count?: string | null
          youtube_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      blog_generation_frequency: "weekly" | "biweekly" | "monthly" | "quarterly"
      blog_post_status: "draft" | "published" | "rejected"
      review_source: "google" | "manual" | "imported" | "website"
      review_status: "pending" | "approved" | "rejected"
      submission_status:
        | "new"
        | "reviewed"
        | "archived"
        | "imported"
        | "pending"
      topic_queue_status: "pending" | "used"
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
    Enums: {
      app_role: ["admin", "user"],
      blog_generation_frequency: ["weekly", "biweekly", "monthly", "quarterly"],
      blog_post_status: ["draft", "published", "rejected"],
      review_source: ["google", "manual", "imported", "website"],
      review_status: ["pending", "approved", "rejected"],
      submission_status: ["new", "reviewed", "archived", "imported", "pending"],
      topic_queue_status: ["pending", "used"],
    },
  },
} as const
