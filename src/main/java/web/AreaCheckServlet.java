package web;

import web.model.HitResult;
import web.model.ResultsBean;

import jakarta.inject.Inject;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@WebServlet("/area-check")
public class AreaCheckServlet extends HttpServlet {

    @Inject
    private ResultsBean resultsBean;

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {

        req.setCharacterEncoding("UTF-8");

        String xStr = req.getParameter("x");
        String yStr = req.getParameter("y");
        String rStr = req.getParameter("r");

        // проверка, что все три параметра вообще пришли
        if (xStr == null || yStr == null || rStr == null) {
            req.setAttribute("error", "Не все параметры переданы на сервер.");
            req.getRequestDispatcher("/index.jsp").forward(req, resp);
            return;
        }

        double x, y, r;
        try {
            x = parseDouble(xStr);
            y = parseDouble(yStr);
            r = parseDouble(rStr);
        } catch (NumberFormatException e) {
            req.setAttribute("error", "Параметры имеют неверный формат.");
            req.getRequestDispatcher("/index.jsp").forward(req, resp);
            return;
        }

        long start = System.nanoTime();
        boolean hit = inArea(x, y, r);
        long execTimeMs = (System.nanoTime() - start) / 1_000_000L;

        String timeStr = LocalDateTime.now()
                .format(DateTimeFormatter.ofPattern("HH:mm:ss dd.MM.yyyy"));

        // создаём результат и сохраняем в бин (SESSION)
        HitResult result = new HitResult(x, y, r, hit, timeStr, execTimeMs);
        if (resultsBean != null) {
            resultsBean.addResult(result);
        }

        // PRG: после POST делаем redirect на страницу результата
        resp.sendRedirect(req.getContextPath() + "/result.jsp");
    }

    // разбор double с учётом запятой
    private double parseDouble(String s) {
        return Double.parseDouble(s.trim().replace(',', '.'));
    }

    // проверка попадания
    private boolean inArea(double x, double y, double r) {
        // круг: x<=0, y>=0, радиус R/2
        if (x <= 0 && y >= 0) {
            return x * x + y * y <= (r * r) / 4.0 + 1e-9;
        }

        // треугольник: y <= -x/2 + R/2
        if (x >= 0 && y >= 0) {
            return y <= (-x / 2.0) + (r / 2.0) + 1e-9;
        }

        // квадрат: 0<=x<=R, -R<=y<=0
        if (x >= 0 && y <= 0) {
            return x <= r && y >= -r && y <= 0;
        }

        return false;
    }
}