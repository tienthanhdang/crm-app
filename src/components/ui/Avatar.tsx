import { getInitials, avatarColor } from '../../lib/utils'

interface Props {
  name: string
  id: string | number
  size?: number
}

export default function Avatar({ name, id, size = 36 }: Props) {
  return (
    <div
      style={{
        width: size,
        height: size,
        minWidth: size,
        background: avatarColor(id),
        borderRadius: size / 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontWeight: 700,
        fontSize: size * 0.33,
        flexShrink: 0,
      }}
    >
      {getInitials(name)}
    </div>
  )
}
