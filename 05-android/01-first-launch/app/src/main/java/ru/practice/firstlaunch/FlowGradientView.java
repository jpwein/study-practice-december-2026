package ru.practice.firstlaunch;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.Shader;
import android.util.AttributeSet;
import android.view.View;
import android.view.animation.LinearInterpolator;

/** Animated, soft red and black gradients: only artwork, not interactive. */
public final class FlowGradientView extends View {
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private ValueAnimator animator;
    private float phase;

    public FlowGradientView(Context context, AttributeSet attrs) {
        super(context, attrs);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
    }

    @Override protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        animator = ValueAnimator.ofFloat(0f, (float) (Math.PI * 2));
        animator.setDuration(15000);
        animator.setRepeatCount(ValueAnimator.INFINITE);
        animator.setInterpolator(new LinearInterpolator());
        animator.addUpdateListener(a -> {
            phase = (float) a.getAnimatedValue();
            invalidate();
        });
        animator.start();
    }

    @Override protected void onDetachedFromWindow() {
        if (animator != null) { animator.cancel(); animator = null; }
        super.onDetachedFromWindow();
    }

    @Override protected void onWindowVisibilityChanged(int visibility) {
        super.onWindowVisibilityChanged(visibility);
        if (animator != null) {
            if (visibility == VISIBLE && animator.isPaused()) animator.resume();
            else if (visibility != VISIBLE && !animator.isPaused()) animator.pause();
        }
    }

    @Override protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        final float w = getWidth(), h = getHeight();
        if (w <= 0 || h <= 0) return;
        final float r = Math.max(w, h);
        canvas.drawColor(0xFF090305);
        blob(canvas, w * (0.17f + 0.17f * sin(phase)), h * (0.18f + 0.17f * cos(phase)),
                r * 0.68f, new int[]{0xFFB41132, 0xC0690A20, 0x00440615});
        blob(canvas, w * (0.89f + 0.15f * cos(phase)), h * (0.78f + 0.19f * sin(phase)),
                r * 0.70f, new int[]{0xFFA61027, 0xD0500712, 0x00000000});
        blob(canvas, w * (0.75f + 0.22f * sin(phase + 1.6f)), h * (0.25f + 0.19f * cos(phase + 1.6f)),
                r * 0.54f, new int[]{0xF0000000, 0xCC110307, 0x00000000});
        blob(canvas, w * (0.15f + 0.22f * cos(phase)), h * (0.88f + 0.12f * sin(phase + 1.6f)),
                r * 0.53f, new int[]{0xFF000000, 0xCC100409, 0x00000000});
        // Keep central typography readable while the red flows underneath.
        blob(canvas, w * 0.50f, h * 0.52f, r * 0.42f,
                new int[]{0xA5000000, 0x50000000, 0x00000000});
    }

    private static float sin(float value) { return (float) Math.sin(value); }
    private static float cos(float value) { return (float) Math.cos(value); }

    private void blob(Canvas canvas, float x, float y, float radius, int[] colors) {
        paint.setShader(new RadialGradient(x, y, Math.max(radius, 1f),
                colors, new float[]{0f, 0.5f, 1f}, Shader.TileMode.CLAMP));
        canvas.drawRect(0, 0, getWidth(), getHeight(), paint);
        paint.setShader(null);
    }
}
