package web;

import jakarta.inject.Inject;
import jakarta.servlet.*;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import web.model.ResultsBean;

import java.io.IOException;

@WebServlet("/controller")
public class ControllerServlet extends HttpServlet {

    @Inject
    private ResultsBean resultsBean;

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {

        req.getRequestDispatcher("/index.jsp").forward(req, resp);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {

        req.setCharacterEncoding("UTF-8");

        // очистка истории
        String action = req.getParameter("action");
        if ("clear".equals(action)) {
            if (resultsBean != null) resultsBean.clear();
            req.getRequestDispatcher("/index.jsp").forward(req, resp);
            return;
        }

        // параметры точки
        String x = req.getParameter("x");
        String y = req.getParameter("y");
        String r = req.getParameter("r");

        if (!notBlank(x) || !notBlank(y) || !notBlank(r)) {
           req.setAttribute("error", "Заполните все параметры: X, Y и R."); //отправляем ощибку на <p id="errors" class="errors">
           req.getRequestDispatcher("/index.jsp").forward(req, resp);
           return;
        }

        req.getRequestDispatcher("/area-check").forward(req, resp);
    }

    private boolean notBlank(String s) {
        return s != null && !s.trim().isEmpty();
    }
}