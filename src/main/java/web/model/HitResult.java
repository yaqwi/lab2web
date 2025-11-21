package web.model;

import java.io.Serializable;

public class HitResult implements Serializable {

    private double x;
    private double y;
    private double r;
    private boolean hit;

    private String time;      // строка с временем
    private long execTimeMs;  // время выполнения в мс

    public HitResult(double x, double y, double r, boolean hit,
                     String time, long execTimeMs) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.hit = hit;
        this.time = time;
        this.execTimeMs = execTimeMs;
    }

    public double getX() { return x; }
    public double getY() { return y; }
    public double getR() { return r; }
    public boolean isHit() { return hit; }
    public String getTime() { return time; }
    public long getExecTimeMs() { return execTimeMs; }
}