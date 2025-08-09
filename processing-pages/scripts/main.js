// Функция для загрузки файла на сервер
function uploadFile() {
    const fileInput = document.getElementById('fileInput'); // Получаем элемент input для выбора файла
    const statusDiv = document.getElementById('status'); // Элемент для отображения статуса
    const downloadLinksDiv = document.getElementById('downloadLinks'); // Элемент для отображения ссылок на скачивание
    const file = fileInput.files[0]; // Получаем выбранный файл

    // Проверяем, был ли выбран файл
    if (!file) {
        statusDiv.textContent = 'Файл не выбран.';
        return;
    }

    const formData = new FormData(); // Создаем объект FormData для отправки файла
    formData.append('file', file); // Добавляем файл в FormData

    statusDiv.textContent = 'Файл загружается...'; // Обновляем статус

    // Отправляем файл на сервер (используем GitLab API)
    fetch(`https://${window.location.hostname}/upload`, {
        method: 'POST',
        body: formData
    })
    .then(response => response.json()) // Ожидаем ответ в формате JSON
    .then(data => {
        statusDiv.textContent = 'Файл обрабатывается...'; // Обновляем статус
        checkPipelineStatus(data.pipeline_id); // Запускаем проверку статуса пайплайна
    })
    .catch(error => {
        statusDiv.textContent = 'Ошибка при загрузке файла.'; // Обрабатываем ошибку
        console.error('Ошибка:', error);
    });
}

// Функция для проверки статуса пайплайна
function checkPipelineStatus(pipelineId) {
    // Получаем ID проекта из URL (например, из https://vidrking.ru/namespace/project/)
    const projectId = encodeURIComponent(window.location.pathname.split('/')[1]);

    // Запрашиваем статус пайплайна через GitLab API
    fetch(`https://${window.location.hostname}/api/v4/projects/${projectId}/pipelines/${pipelineId}`)
    .then(response => response.json()) // Ожидаем ответ в формате JSON
    .then(data => {
        if (data.status === 'success') { // Если пайплайн успешно завершен
            document.getElementById('status').textContent = 'Файл обработан.';
            provideDownloadLinks(); // Предоставляем ссылки для скачивания
        } else { // Если пайплайн еще не завершен
            setTimeout(() => checkPipelineStatus(pipelineId), 5000); // Повторяем проверку через 5 секунд
        }
    })
    .catch(error => {
        console.error('Ошибка при проверке статуса пайплайна:', error);
    });
}

// Функция для предоставления ссылок на скачивание обработанных файлов
function provideDownloadLinks() {
    // Запрашиваем содержимое папки public, где хранятся обработанные файлы
    fetch(`https://${window.location.hostname}/public/`)
    .then(response => response.text()) // Ожидаем ответ в виде текста (HTML)
    .then(text => {
        const parser = new DOMParser(); // Создаем парсер для обработки HTML
        const htmlDocument = parser.parseFromString(text, 'text/html'); // Парсим HTML
        const links = htmlDocument.querySelectorAll('a'); // Находим все ссылки
        const downloadLinksDiv = document.getElementById('downloadLinks'); // Элемент для отображения ссылок

        // Очищаем предыдущие ссылки
        downloadLinksDiv.innerHTML = '';

        // Перебираем все ссылки
        links.forEach(link => {
            if (link.href.includes('.update')) { // Если ссылка ведет на обработанный файл
                const downloadLink = document.createElement('a'); // Создаем новую ссылку
                downloadLink.href = link.href; // Устанавливаем URL для скачивания
                downloadLink.textContent = `Скачать ${link.href.split('/').pop()}`; // Устанавливаем текст ссылки
                downloadLink.style.display = 'block'; // Делаем ссылку блочной
                downloadLinksDiv.appendChild(downloadLink); // Добавляем ссылку на страницу
            }
        });
    })
    .catch(error => {
        console.error('Ошибка при получении ссылок:', error);
    });
}