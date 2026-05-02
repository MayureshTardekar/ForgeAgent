import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const record = payload.record;

    if (!record || !record.conversation_id) {
      throw new Error('Invalid payload: Missing conversation_id');
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Fetch conversation to get bot_id
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .select('bot_id, messages(id)')
      .eq('id', record.conversation_id)
      .single();

    if (convError || !conversation) {
      throw new Error(`Error fetching conversation: ${convError?.message || 'Not found'}`);
    }

    const messageCount = conversation.messages?.length || 0;

    // 2. Fetch bot to get user_id (owner) and bot name
    const { data: bot, error: botError } = await supabase
      .from('bots')
      .select('user_id, name')
      .eq('id', conversation.bot_id)
      .single();

    if (botError || !bot) {
      throw new Error(`Error fetching bot: ${botError?.message || 'Not found'}`);
    }

    // 3. Fetch user profile to get email and notification preferences
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email, notification_prefs')
      .eq('id', bot.user_id)
      .single();

    if (profileError || !profile) {
      throw new Error(`Error fetching profile: ${profileError?.message || 'Not found'}`);
    }

    // 4. Check if handoff alerts are enabled
    const prefs = profile.notification_prefs as Record<string, boolean>;
    if (!prefs || prefs.handoff_alerts !== true) {
      console.log(`User ${bot.user_id} has handoff_alerts disabled. Skipping email.`);
      return new Response(JSON.stringify({ message: "Alerts disabled by user." }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    if (!profile.email) {
       console.log(`User ${bot.user_id} has no email address. Skipping email.`);
       return new Response(JSON.stringify({ message: "No user email." }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    if (!RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is not configured in edge secrets.');
    }

    // 5. Send Email via Resend
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'ForgeAgent <onboarding@resend.dev>', // Resend's required default for unverified domains
        to: [profile.email],
        subject: `[Handoff Request] User requested human assistance for bot: ${bot.name}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
            <h2 style="color: #333;">Human Handoff Request</h2>
            <p>Hello,</p>
            <p>A user chatting with your bot <strong>${bot.name}</strong> has requested human assistance.</p>
            
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0 0 10px 0;"><strong>Reason provided:</strong> ${record.reason || 'None provided'}</p>
              <p style="margin: 0;"><strong>Conversation Messages:</strong> ${messageCount}</p>
            </div>
            
            <p>You can view this conversation and respond to the user by logging into your ForgeAgent dashboard.</p>
            
            <div style="text-align: center; margin-top: 30px;">
               <a href="${Deno.env.get('APP_URL') || 'http://localhost:5173'}/dashboard/conversations" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">View Conversations</a>
            </div>
            
            <p style="margin-top: 40px; font-size: 12px; color: #888; text-align: center;">
              You received this email because you have Handoff Alerts enabled in your ForgeAgent settings.
            </p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errorData = await res.text();
      throw new Error(`Resend API Error: ${errorData}`);
    }

    const responseData = await res.json();
    return new Response(JSON.stringify(responseData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error: any) {
    console.error('Error processing handoff alert:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
