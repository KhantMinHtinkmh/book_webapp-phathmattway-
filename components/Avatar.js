export function Avatar({ profile, user, size = 72 }) {
  const name = profile?.display_name || user?.email || ""
  const initial = name.trim().slice(0, 1).toUpperCase() || "?"
  if (profile?.avatar_url) {
    return (
      <img
        className="avatar"
        src={profile.avatar_url}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <span className="avatar avatar-fallback" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {initial}
    </span>
  )
}
