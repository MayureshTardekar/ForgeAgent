
# Fix Authentication & Missing Routes

## Problem Summary

Two interconnected issues are blocking the app:

1. **"Failed to create bot: The request was denied"** - No login system exists, so `supabase.auth.getUser()` returns null, and RLS policies block all operations
2. **404 on "My Bots" and "Documents"** - Sidebar links to `/dashboard/bots` and `/dashboard/documents` but these routes don't exist in `App.tsx`

---

## Implementation Plan

### Phase 1: Create Authentication Page

**New File: `src/pages/Auth.tsx`**

- Tab-based UI with "Sign In" and "Sign Up" options
- Email + password fields with validation
- Uses Supabase Auth methods:
  - `supabase.auth.signInWithPassword()`
  - `supabase.auth.signUp()` with `emailRedirectTo`
- Error handling with toast notifications
- Auto-redirect to `/dashboard` on successful login
- Matches app's existing design system

### Phase 2: Protect Dashboard Routes

**Modify: `src/components/layout/DashboardLayout.tsx`**

- Import and use `useAuth()` hook
- Check authentication state on mount
- Redirect unauthenticated users to `/auth`
- Show loading spinner while checking auth
- Uses `useNavigate` from react-router-dom

### Phase 3: Add Missing Dashboard Pages

**New File: `src/pages/dashboard/Bots.tsx`**

- Lists all user's bots in a grid layout
- Reuses existing `BotCard` component
- Includes "Create Bot" button
- Handles empty state

**New File: `src/pages/dashboard/Documents.tsx`**

- Shows documents across all bots
- Displays which bot each document belongs to
- Links to individual bot document pages

### Phase 4: Register New Routes

**Modify: `src/App.tsx`**

Add the following routes:
```text
/auth                    -> Auth.tsx (login/signup)
/dashboard/bots          -> Bots.tsx (list all bots)
/dashboard/documents     -> Documents.tsx (all documents)
```

### Phase 5: Add Header Sign-Out

**Modify: `src/components/layout/DashboardHeader.tsx`**

- Add working sign-out functionality
- Call `supabase.auth.signOut()`
- Redirect to `/auth` after logout

---

## Files Summary

| File | Action | Purpose |
|------|--------|---------|
| `src/pages/Auth.tsx` | Create | Login/signup page with Supabase Auth |
| `src/pages/dashboard/Bots.tsx` | Create | "My Bots" listing page |
| `src/pages/dashboard/Documents.tsx` | Create | Global documents view |
| `src/App.tsx` | Modify | Add `/auth`, `/dashboard/bots`, `/dashboard/documents` routes |
| `src/components/layout/DashboardLayout.tsx` | Modify | Add auth protection + redirect |
| `src/components/layout/DashboardHeader.tsx` | Modify | Add sign-out functionality |

---

## Technical Details

### Auth Page Structure
```text
+----------------------------------+
|          AgentForge              |
|                                  |
|  +----------------------------+  |
|  |  Sign In  |  Sign Up       |  |
|  +----------------------------+  |
|                                  |
|  Email: [__________________]     |
|  Password: [________________]    |
|                                  |
|  [     Sign In / Sign Up    ]   |
|                                  |
+----------------------------------+
```

### Dashboard Protection Flow
```text
User visits /dashboard
        |
        v
   Check auth state
        |
   +----+----+
   |         |
Loading   Has Session?
   |         |
   v      No |  Yes
Spinner     |    |
            v    v
      Redirect  Render
      to /auth  Dashboard
```

### Database Trigger (Already Exists)
The `profiles` table has an `on_auth_user_created` trigger that auto-creates profiles on signup - no migration needed.

---

## Post-Implementation Notes

After implementing, users should:
1. Disable "Confirm email" in Supabase Auth settings for faster testing
2. Sign up with a new account to test the flow
3. Bot creation will work once logged in (RLS policies will pass)
