-- Welcome Email Trigger
-- This trigger automatically sends a welcome/promo email when a new user signs up.
--
-- Prerequisites:
-- 1. Deploy the welcome-email edge function first
-- 2. Enable the pg_net extension in Supabase (Database > Extensions > pg_net)
-- 3. Run this SQL in the Supabase SQL Editor
--
-- Note: Replace <YOUR_PROJECT_REF> with your actual Supabase project reference
-- and <YOUR_SERVICE_ROLE_KEY> with your service role key (keep it secret!)

-- Enable pg_net if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Create or replace the function that sends the welcome email
CREATE OR REPLACE FUNCTION public.send_welcome_email()
RETURNS TRIGGER AS $$
DECLARE
  payload jsonb;
  display_name text;
BEGIN
  -- Extract display name from user metadata if available
  display_name := NEW.raw_user_meta_data->>'display_name';
  
  -- Build the payload
  payload := jsonb_build_object(
    'email', NEW.email,
    'user_id', NEW.id::text,
    'display_name', display_name
  );

  -- Call the edge function via HTTP
  -- IMPORTANT: Replace the URL and key with your actual values
  PERFORM extensions.http_post(
    url := 'https://<YOUR_PROJECT_REF>.supabase.co/functions/v1/welcome-email',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer <YOUR_SERVICE_ROLE_KEY>'
    ),
    body := payload
  );

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the user creation
    RAISE WARNING 'Failed to send welcome email: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created_send_welcome ON auth.users;

-- Create the trigger
CREATE TRIGGER on_auth_user_created_send_welcome
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.send_welcome_email();

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.send_welcome_email() TO service_role;

-- Verify the trigger was created
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created_send_welcome';
