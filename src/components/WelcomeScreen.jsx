export default function WelcomeScreen({ onStart }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'absolute', width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)',
        top: '10%', left: '50%', transform: 'translateX(-50%)',
        pointerEvents: 'none',
      }} />

      {/* Floating value pills */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {[
          { label: 'Integrity', top: '12%', left: '8%', color: '#8B5CF6', delay: 0 },
          { label: 'Love', top: '18%', right: '10%', color: '#EF4444', delay: 0.2 },
          { label: 'Growth', top: '78%', left: '6%', color: '#22C55E', delay: 0.4 },
          { label: 'Courage', top: '72%', right: '8%', color: '#F97316', delay: 0.1 },
          { label: 'Family', top: '48%', left: '3%', color: '#EC4899', delay: 0.3 },
          { label: 'Wisdom', top: '45%', right: '4%', color: '#F59E0B', delay: 0.5 },
        ].map((pill, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: pill.top, left: pill.left, right: pill.right,
            background: `${pill.color}18`,
            border: `1px solid ${pill.color}40`,
            borderRadius: 50,
            padding: '6px 14px',
            fontSize: 13,
            color: pill.color,
            fontWeight: 600,
            animation: `fadeIn 0.8s ease ${pill.delay}s both`,
            whiteSpace: 'nowrap',
          }}>
            {pill.label}
          </div>
        ))}
      </div>

      {/* Main content */}
      <div style={{ textAlign: 'center', maxWidth: 360, position: 'relative' }}>
        <div style={{
          fontSize: 64,
          marginBottom: 20,
          animation: 'fadeIn 0.6s ease both',
        }}>
          🧭
        </div>

        <h1 style={{
          fontSize: 40,
          fontWeight: 700,
          letterSpacing: -1.5,
          marginBottom: 16,
          lineHeight: 1.1,
          animation: 'slideUp 0.6s ease 0.1s both',
        }}>
          Values<br />Compass
        </h1>

        <p style={{
          color: 'var(--text-secondary)',
          fontSize: 17,
          lineHeight: 1.7,
          marginBottom: 12,
          animation: 'slideUp 0.6s ease 0.2s both',
        }}>
          Discover the values that define who you are and what matters most in your life.
        </p>

        <p style={{
          color: 'var(--text-muted)',
          fontSize: 14,
          lineHeight: 1.6,
          marginBottom: 36,
          animation: 'slideUp 0.6s ease 0.25s both',
        }}>
          Based on the <em>Acceptance & Commitment Therapy</em> (ACT) framework for values clarification.
        </p>

        {/* How it works */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          padding: '20px 20px',
          marginBottom: 28,
          textAlign: 'left',
          animation: 'slideUp 0.6s ease 0.3s both',
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>
            How It Works
          </div>
          {[
            { step: '1', icon: '📋', label: 'Rate All 50 Values', desc: 'Not / Slightly / Really Important' },
            { step: '2', icon: '🔍', label: 'Spot Issue-Driven Ones', desc: 'Set aside problem-driven choices' },
            { step: '3', icon: '🏆', label: 'Pick Your Top 10 → 5 → 3', desc: 'Narrow to your core values' },
            { step: '4', icon: '🌱', label: 'Committed Actions', desc: 'Turn values into action' },
          ].map((item) => (
            <div key={item.step} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '8px 0',
              borderBottom: item.step !== '4' ? '1px solid var(--border)' : 'none',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'var(--bg-elevated)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, flexShrink: 0,
              }}>
                {item.icon}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{item.label}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onStart}
          style={{
            width: '100%',
            padding: '20px',
            background: 'var(--accent)',
            color: '#fff',
            border: 'none',
            borderRadius: 16,
            fontSize: 18,
            fontWeight: 700,
            boxShadow: '0 10px 30px rgba(139,92,246,0.45)',
            animation: 'slideUp 0.6s ease 0.4s both',
            letterSpacing: 0.5,
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
          }}
          onMouseEnter={e => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 14px 36px rgba(139,92,246,0.55)';
          }}
          onMouseLeave={e => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 10px 30px rgba(139,92,246,0.45)';
          }}
        >
          Discover My Values →
        </button>

        <p style={{
          marginTop: 14,
          fontSize: 12,
          color: 'var(--text-muted)',
          animation: 'fadeIn 0.6s ease 0.5s both',
        }}>
          Takes about 5–10 minutes · No account needed
        </p>
      </div>
    </div>
  );
}
