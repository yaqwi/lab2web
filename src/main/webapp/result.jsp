<%@ page contentType="text/html; charset=UTF-8"
         pageEncoding="UTF-8"
         isELIgnored="false"
         language="java" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8"/>
    <title>Результат проверки</title>
    <link rel="stylesheet" href="styles.css"></head>
<body class="result-page">
<h1>Результат</h1>

<c:set var="last" value="${resultsBean.last}"/>

<div class="main-container">
    <div class="left-panel">
        <h3 class="section-title">Параметры запроса</h3>
        <c:if test="${last != null}">
            <div class="card">
                <table>
                    <tr>
                        <th>Параметр</th>
                        <th>Значение</th>
                    </tr>
                    <tr>
                        <td>X</td>
                        <td>${last.x}</td>
                    </tr>
                    <tr>
                        <td>Y</td>
                        <td>${last.y}</td>
                    </tr>
                    <tr>
                        <td>R</td>
                        <td>${last.r}</td>
                    </tr>
                    <tr>
                        <td>Время запроса</td>
                        <td>${last.time}</td>
                    </tr>
                    <tr>
                        <td>Время выполнения, мс</td>
                        <td>${last.execTimeMs}</td>
                    </tr>
                </table>
            </div>

            <h3 class="section-title">Результат</h3>
            <div class="card">
                <p>
                    Точка
                    (<strong>${last.x}</strong>, <strong>${last.y}</strong>) при R = <strong>${last.r}</strong>:
                    <strong>
                        ${last.hit ? 'ПОПАЛА В ОБЛАСТЬ' : 'НЕ ПОПАЛА В ОБЛАСТЬ'}
                    </strong>
                </p>
            </div>
        </c:if>

        <p style="margin-top: 16px;">
            <a href="${pageContext.request.contextPath}/controller">Вернуться к форме</a>
        </p>
    </div>
</div>

</body>
</html>