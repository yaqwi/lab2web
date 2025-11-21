<%@ page contentType="text/html; charset=UTF-8"
         pageEncoding="UTF-8"
         isELIgnored="false"
         language="java" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="ru">

<head>
    <meta charset="UTF-8" />
    <title>Lab2 web</title>
    <link rel="stylesheet" href="styles.css">
</head>

<body>
<h1>Лукина Татьяна — P3232 — 62781</h1>

<div class="main-container">
    <div class="left-panel">
        <h3 class="section-title">Ввод данных</h3>
        <div class="card">
            <form id="hit-form" method="POST" action="controller">
                <table>
                    <tr>
                        <th>Параметр</th>
                        <th>Значение</th>
                    </tr>
                    <tr>
                        <td>X</td>
                        <td id="x-buttons">
                            <!-- скрытое поле для выбранного X -->
                            <input type="hidden" id="x-input" name="x"/>

                            <button type="button" data-x="-2">-2</button>
                            <button type="button" data-x="-1.5">-1.5</button>
                            <button type="button" data-x="-1">-1</button>
                            <button type="button" data-x="-0.5">-0.5</button>
                            <br/>
                            <button type="button" data-x="0">0</button>
                            <button type="button" data-x="0.5">0.5</button>
                            <button type="button" data-x="1">1</button>
                            <button type="button" data-x="1.5">1.5</button>
                            <button type="button" data-x="2">2</button>
                        </td>
                    </tr>
                    <tr>
                        <td>Y</td>
                        <td>
                            <input type="text" name="y" placeholder="от -3 до 5"/>
                        </td>
                    </tr>
                    <tr>
                        <td>R</td>
                        <td>
                            <input type="text" name="r" placeholder="от 2 до 5"/>
                        </td>
                    </tr>
                    <tr>
                        <td></td>
                        <td>
                            <button id="check-btn" type="button">Проверить</button>
                            <button id="clear-btn" type="button">
                                Очистить историю
                            </button>
                        </td>
                    </tr>
                </table>
            </form>
            <p id="errors" class="errors">
                <c:if test="${not empty error}">
                    ${error}
                </c:if>
            </p>
        </div>

        <h3 class="section-title">Координатная плоскость</h3>
        <div class="card" style="padding:12px; width:fit-content; margin:0 auto;">
            <canvas id="plot" width="480" height="400"
                    data-last-x="${resultsBean.last != null ? resultsBean.last.x : ''}"
                    data-last-y="${resultsBean.last != null ? resultsBean.last.y : ''}"
                    data-last-hit="${resultsBean.last != null ? resultsBean.last.hit : ''}">
            </canvas>
        </div>
    </div>

    <div class="right-panel">
        <h3 class="section-title">История проверок</h3>
        <div class="card">
            <table>
                <thead>
                <tr>
                    <th>№</th>
                    <th>Время</th>
                    <th>X</th>
                    <th>Y</th>
                    <th>R</th>
                    <th>Результат</th>
                    <th>Время выполнения, мс</th>
                </tr>
                </thead>
                <tbody id="results-body">
                        <c:forEach var="item" items="${resultsBean.results}" varStatus="st">
                            <tr>
                            <td>${st.index + 1}</td>
                            <td>${item.time}</td>
                            <td>${item.x}</td>
                            <td>${item.y}</td>
                            <td>${item.r}</td>
                            <td>
                                <c:choose>
                                    <c:when test="${item.hit}">Попал</c:when>
                                    <c:otherwise>Не попал</c:otherwise>
                                </c:choose>
                            </td>
                            <td>${item.execTimeMs}</td>
                        </tr>
                    </c:forEach>
                </tbody>
            </table>
        </div>
    </div>
</div>

<script src="script.js"></script>
</body>
</html>