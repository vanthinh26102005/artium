import type { HostingEvent } from "@domains/events/state/useHostingEventsStore";
import type { EmailTemplateData } from "@domains/events/types/invitation";
import { mockProfiles } from "@domains/discover/mock/mockProfiles";

/**
 * Email service for sending event invitations
 *
 * CURRENT: Mock implementation for UI development
 * FUTURE: Will be replaced with Google OAuth + SendGrid integration
 */
class EmailService {
  /**
   * Send event invitations to recipients
   *
   * MOCK IMPLEMENTATION - No real emails sent
   *
   * Future integration steps:
   * 1. Google OAuth: Request gmail.send scope
   * 2. User authorizes -> Get OAuth tokens
   * 3. Send tokens to backend for storage
   * 4. Backend uses tokens to send via Gmail API or SendGrid
   *
   * @param eventId - The event ID
   * @param recipientIds - Array of user IDs to invite
   * @returns Promise that resolves when invitations are sent
   */
  async sendInvitations(
    eventId: string,
    recipientIds: string[]
  ): Promise<void> {
    // MOCK IMPLEMENTATION
    console.log("📧 [MOCK] Sending invitations:", {
      eventId,
      recipientIds,
      recipientCount: recipientIds.length,
      timestamp: new Date().toISOString(),
    });

    // Simulate network delay (800ms)
    await new Promise((resolve) => setTimeout(resolve, 800));

    // TODO: Replace with actual email sending
    //
    // Option 1: Google OAuth + Gmail API
    // const response = await fetch("/api/auth/google/authorize", {
    //   method: "POST",
    //   body: JSON.stringify({ scope: "gmail.send" }),
    // });
    // Redirect to Google consent screen -> Get tokens -> Send via Gmail API
    //
    // Option 2: SendGrid API
    // const response = await fetch("/api/invitations/send", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ eventId, recipientIds, templateData }),
    // });
    // if (!response.ok) throw new Error("Failed to send invitations");

    console.log("✅ [MOCK] Invitations sent successfully");
  }

  /**
   * Generate email template data for rendering
   *
   * @param event - The event to create template for
   * @param recipientIds - Array of recipient IDs
   * @returns Email template data
   */
  generateTemplateData(
    event: HostingEvent,
    recipientIds: string[]
  ): EmailTemplateData {
    // Mock current user (future: get from auth context)
    const host = {
      fullName: "Hữu Phan",
      username: "huuphan",
      avatarUrl: "https://i.pravatar.cc/96?img=1",
    };

    // Get recipient data from mock profiles
    const recipients = recipientIds.map((id) => {
      const profile = mockProfiles.find((p) => p.id === id);
      return {
        id,
        fullName: profile?.fullName || "Unknown User",
        email: `${profile?.username || "unknown"}@artium.com`, // Mock email
      };
    });

    return { event, host, recipients };
  }
}

export const emailService = new EmailService();
