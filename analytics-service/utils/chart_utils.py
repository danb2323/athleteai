"""
Shared matplotlib helpers. Centralizing figure styling here means every
chart the service produces (trend lines, comparisons, monthly bars) looks
consistent without repeating rcParams everywhere.
"""
import base64
import io
import matplotlib
matplotlib.use("Agg")  # headless rendering — no display server in a container
import matplotlib.pyplot as plt

# Brand palette pulled from the frontend design tokens so exported charts
# visually match the dashboard.
COLORS = {
    "primary": "#C8FF4D",
    "secondary": "#3DDC97",
    "warn": "#FF6B4A",
    "bg": "#0B0F0E",
    "surface": "#131A18",
    "text": "#F2F5F1",
    "muted": "#8B9893",
}


def style_axes(ax, title=None, ylabel=None):
    ax.set_facecolor(COLORS["surface"])
    ax.figure.set_facecolor(COLORS["bg"])
    ax.tick_params(colors=COLORS["muted"], labelsize=9)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(COLORS["muted"])
    ax.spines["bottom"].set_color(COLORS["muted"])
    if title:
        ax.set_title(title, color=COLORS["text"], fontsize=13, fontweight="bold", pad=12)
    if ylabel:
        ax.set_ylabel(ylabel, color=COLORS["muted"], fontsize=10)
    ax.grid(True, alpha=0.12, color=COLORS["text"])


def figure_to_base64(fig) -> str:
    """Renders a matplotlib figure to a base64 PNG string for embedding
    directly in a JSON API response (no temp files, no static hosting)."""
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=150, bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)
    buf.seek(0)
    return base64.b64encode(buf.read()).decode("utf-8")
