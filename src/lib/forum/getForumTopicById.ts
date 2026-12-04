import { createClient } from "@/lib/supabase/server";

import type { ForumTopicWithReplies, UserRole } from "@/types/forum";

type ProfileInfo = {
  username: string | null;
  role: UserRole;
};

export async function getForumTopicById(
  topicId: string,
  includeHiddenTopic = false,
  includeHiddenReplies = false,
): Promise<ForumTopicWithReplies | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("forum_topics")
    .select(
      `
      id,
      category_id,
      user_id,
      product_id,
      title,
      content,
      is_pinned,
      is_locked,
      is_hidden,
      created_at,
      updated_at,
      forum_replies (
        id,
        topic_id,
        user_id,
        content,
        is_official,
        is_hidden,
        created_at,
        updated_at
      )
    `,
    )
    .eq("id", topicId)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch forum topic:", error);
    throw new Error("Could not fetch forum topic.");
  }

  if (!data) {
    return null;
  }

  if (data.is_hidden && !includeHiddenTopic) {
    return null;
  }

  const visibleReplies = (data.forum_replies ?? [])
    .filter((reply) => includeHiddenReplies || !reply.is_hidden)
    .sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );

  const userIds = [
    data.user_id,
    ...visibleReplies.map((reply) => reply.user_id),
  ].filter((id): id is string => id != null);

  const uniqueUserIds = [...new Set(userIds)];

  const profileMap = new Map<string, ProfileInfo>();

  if (uniqueUserIds.length > 0) {
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, username, role")
      .in("id", uniqueUserIds);

    if (profileError) {
      console.error("Failed to fetch forum usernames:", {
        message: profileError.message,
        code: profileError.code,
        details: profileError.details,
        hint: profileError.hint,
      });
    } else {
      profiles?.forEach((profile) => {
        profileMap.set(profile.id, {
          username: profile.username,
          role: profile.role === "admin" ? "admin" : "user",
        });
      });
    }
  }

  const topicAuthorProfile = data.user_id
    ? profileMap.get(data.user_id)
    : undefined;

  return {
    ...data,

    author_username: topicAuthorProfile?.username ?? null,

    author_role: topicAuthorProfile?.role ?? "user",

    forum_replies: visibleReplies.map((reply) => {
      const profile = reply.user_id ? profileMap.get(reply.user_id) : undefined;

      return {
        ...reply,
        username: profile?.username ?? null,
        role: profile?.role ?? "user",
      };
    }),
  };
}
