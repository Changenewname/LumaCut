export const languages = [
  '简体中文',
  '繁體中文',
  'English',
  '日本語',
  '한국어',
  'Español',
  'Français',
  'Deutsch',
  'Português',
  'Русский',
]
export const codes = ['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ru']
export const dict = Object.fromEntries(
  `new 新建工程|新增專案|New project|新規プロジェクト|새 프로젝트|Nuevo proyecto|Nouveau projet|Neues Projekt|Novo projeto|Новый проект
open 打开工程|開啟專案|Open project|プロジェクトを開く|프로젝트 열기|Abrir proyecto|Ouvrir le projet|Projekt öffnen|Abrir projeto|Открыть проект
save 打包保存工程|封裝儲存專案|Save project with media|素材を含めて保存|미디어 포함 저장|Guardar con medios|Enregistrer avec médias|Mit Medien speichern|Salvar com mídia|Сохранить с медиа
demo 打开示例|開啟範例|Open demo|デモを開く|데모 열기|Abrir ejemplo|Ouvrir la démo|Demo öffnen|Abrir exemplo|Открыть пример
file 文件|檔案|File|ファイル|파일|Archivo|Fichier|Datei|Arquivo|Файл
edit 剪辑|剪輯|Editing|編集|편집|Edición|Montage|Schnitt|Edição|Монтаж
color 调色|調色|Color|カラー|색상|Color|Couleur|Farbe|Cor|Цвет
audio 音频|音訊|Audio|オーディオ|오디오|Audio|Audio|Audio|Áudio|Звук
motion 动画|動畫|Animation|アニメーション|애니메이션|Animación|Animation|Animation|Animação|Анимация
export 导出|匯出|Export|書き出し|내보내기|Exportar|Exporter|Exportieren|Exportar|Экспорт
import 导入素材|匯入素材|Import media|メディアを読み込む|미디어 가져오기|Importar medios|Importer|Importieren|Importar mídia|Импорт
settings 首选项|偏好設定|Preferences|環境設定|환경 설정|Preferencias|Préférences|Einstellungen|Preferências|Настройки
project 项目|專案|Project|プロジェクト|프로젝트|Proyecto|Projet|Projekt|Projeto|Проект
fx 效果|效果|Effects|エフェクト|효과|Efectos|Effets|Effekte|Efeitos|Эффекты
title 文字|文字|Text|テキスト|텍스트|Texto|Texte|Text|Texto|Текст
program 节目监视器|節目監看器|Program|プログラム|프로그램|Programa|Programme|Programm|Programa|Программа
controls 效果控件|效果控制|Effect controls|エフェクト制御|효과 컨트롤|Controles|Options d’effet|Effektsteuerung|Controles|Параметры
mixer 混音器|混音器|Mixer|ミキサー|믹서|Mezclador|Mixage|Mischer|Mixer|Микшер
timeline 时间线|時間軸|Timeline|タイムライン|타임라인|Línea de tiempo|Montage|Zeitleiste|Linha do tempo|Таймлайн
search 搜索素材|搜尋素材|Search media|素材を検索|미디어 검색|Buscar medios|Rechercher|Medien suchen|Buscar mídia|Поиск медиа
list 列表|清單|List|リスト|목록|Lista|Liste|Liste|Lista|Список
grid 网格|格狀|Grid|グリッド|격자|Cuadrícula|Grille|Raster|Grade|Сетка
add 添加到时间线|加入時間軸|Add to timeline|タイムラインに追加|타임라인에 추가|Añadir a secuencia|Ajouter au montage|Zum Schnitt hinzufügen|Adicionar à sequência|Добавить на таймлайн
drop 拖入视频、图片或音频|拖入影片、圖片或音訊|Drop video, images or audio|動画、画像、音声をドロップ|동영상, 이미지 또는 오디오 끌어오기|Arrastra vídeo, imágenes o audio|Déposez vos médias ici|Medien hier ablegen|Arraste vídeo, fotos ou áudio|Перетащите видео, фото или звук
undo 撤销|復原|Undo|取り消し|실행 취소|Deshacer|Annuler|Rückgängig|Desfazer|Отменить
redo 重做|重做|Redo|やり直し|다시 실행|Rehacer|Rétablir|Wiederholen|Refazer|Повторить
play 播放 / 暂停|播放 / 暫停|Play / Pause|再生 / 停止|재생 / 일시정지|Reproducir / Pausa|Lecture / Pause|Wiedergabe / Pause|Reproduzir / Pausar|Пуск / Пауза
prev 上一帧|上一幀|Previous frame|前のフレーム|이전 프레임|Fotograma anterior|Image précédente|Vorheriges Bild|Quadro anterior|Кадр назад
next 下一帧|下一幀|Next frame|次のフレーム|다음 프레임|Fotograma siguiente|Image suivante|Nächstes Bild|Próximo quadro|Кадр вперёд
home 起点|起點|Start|先頭|처음|Inicio|Début|Anfang|Início|Начало
end 终点|終點|End|末尾|끝|Fin|Fin|Ende|Fim|Конец
loop 循环播放|循環播放|Loop|ループ|반복|Bucle|Boucle|Schleife|Repetir|Повтор
in 标记入点|標示入點|Mark in|イン点|시작점|Marcar entrada|Point d’entrée|In-Punkt|Marcar entrada|Точка входа
out 标记出点|標示出點|Mark out|アウト点|종료점|Marcar salida|Point de sortie|Out-Punkt|Marcar saída|Точка выхода
clear 清除区间|清除區間|Clear range|範囲を消去|구간 지우기|Borrar rango|Effacer la plage|Bereich löschen|Limpar intervalo|Сброс диапазона
full 全屏|全螢幕|Full screen|全画面|전체 화면|Pantalla completa|Plein écran|Vollbild|Tela cheia|На весь экран
snapshot 导出当前帧|匯出目前影格|Save frame|フレームを保存|프레임 저장|Guardar fotograma|Exporter l’image|Bild speichern|Salvar quadro|Сохранить кадр
select 选择工具|選取工具|Selection|選択|선택|Selección|Sélection|Auswahl|Seleção|Выбор
split 分割|分割|Split|分割|분할|Dividir|Scinder|Teilen|Dividir|Разрезать
razor 剃刀工具|剃刀工具|Razor|レーザー|자르기 도구|Cuchilla|Cutter|Rasierklinge|Lâmina|Лезвие
del 删除|刪除|Delete|削除|삭제|Eliminar|Supprimer|Löschen|Excluir|Удалить
ripple 波纹删除|波紋刪除|Ripple delete|リップル削除|잔물결 삭제|Eliminar y cerrar hueco|Supprimer et raccorder|Lücke schließen|Excluir e unir|Удалить со сдвигом
duplicate 复制片段|複製片段|Duplicate clip|複製|클립 복제|Duplicar clip|Dupliquer|Duplizieren|Duplicar clipe|Дублировать
copy 复制|複製|Copy|コピー|복사|Copiar|Copier|Kopieren|Copiar|Копировать
paste 粘贴|貼上|Paste|ペースト|붙여넣기|Pegar|Coller|Einfügen|Colar|Вставить
detach 分离音频|分離音訊|Detach audio|音声を分離|오디오 분리|Separar audio|Séparer l’audio|Audio trennen|Separar áudio|Отделить звук
snap 吸附|吸附|Snapping|スナップ|자석|Ajuste magnético|Magnétisme|Einrasten|Encaixe|Привязка
marker 标记|標記|Marker|マーカー|마커|Marcador|Marqueur|Marke|Marcador|Маркер
fit 适合窗口|符合視窗|Fit|全体表示|맞춤|Ajustar|Ajuster|Einpassen|Ajustar|Вписать
zoom 缩放|縮放|Zoom|ズーム|확대|Zoom|Zoom|Zoom|Zoom|Масштаб
videoTrack 添加视频轨|新增視訊軌|Add video track|ビデオトラック追加|비디오 트랙 추가|Añadir pista de vídeo|Ajouter une piste vidéo|Videospur hinzufügen|Adicionar faixa de vídeo|Добавить видеодорожку
audioTrack 添加音轨|新增音軌|Add audio track|音声トラック追加|오디오 트랙 추가|Añadir pista de audio|Ajouter une piste audio|Audiospur hinzufügen|Adicionar faixa de áudio|Добавить аудиодорожку
lock 锁定|鎖定|Lock|ロック|잠금|Bloquear|Verrouiller|Sperren|Bloquear|Блокировка
hide 隐藏|隱藏|Hide|非表示|숨기기|Ocultar|Masquer|Ausblenden|Ocultar|Скрыть
mute 静音|靜音|Mute|ミュート|음소거|Silenciar|Muet|Stumm|Silenciar|Без звука
solo 独奏|獨奏|Solo|ソロ|솔로|Solo|Solo|Solo|Solo|Соло
record 录音|錄音|Record|録音|녹음|Grabar|Enregistrer|Aufnehmen|Gravar|Запись
master 主输出|主輸出|Master|マスター|마스터|Máster|Principal|Master|Mestre|Мастер
level 电平|電平|Levels|レベル|레벨|Niveles|Niveaux|Pegel|Níveis|Уровни
spectrum 频谱|頻譜|Spectrum|スペクトル|스펙트럼|Espectro|Spectre|Spektrum|Espectro|Спектр
wave 波形|波形|Waveform|波形|파형|Forma de onda|Forme d’onde|Wellenform|Forma de onda|Волна
transform 变换|變換|Transform|トランスフォーム|변형|Transformar|Transformation|Transformieren|Transformar|Трансформация
position 位置|位置|Position|位置|위치|Posición|Position|Position|Posição|Положение
scale 缩放比例|縮放比例|Scale|スケール|크기|Escala|Échelle|Skalierung|Escala|Размер
rotation 旋转|旋轉|Rotation|回転|회전|Rotación|Rotation|Drehung|Rotação|Поворот
opacity 不透明度|不透明度|Opacity|不透明度|불투명도|Opacidad|Opacité|Deckkraft|Opacidade|Непрозрачность
blend 混合模式|混合模式|Blend mode|描画モード|혼합 모드|Modo de fusión|Fusion|Mischmodus|Mesclagem|Наложение
normal 正常|正常|Normal|通常|표준|Normal|Normal|Normal|Normal|Обычный
screen 滤色|濾色|Screen|スクリーン|스크린|Trama|Écran|Negativ multiplizieren|Tela|Экран
multiply 正片叠底|色彩增值|Multiply|乗算|곱하기|Multiplicar|Produit|Multiplizieren|Multiplicar|Умножение
overlay 叠加|覆蓋|Overlay|オーバーレイ|오버레이|Superponer|Incrustation|Überlagern|Sobrepor|Перекрытие
key 关键帧|關鍵影格|Keyframe|キーフレーム|키프레임|Fotograma clave|Image clé|Keyframe|Quadro-chave|Ключевой кадр
ease 插值|插值|Interpolation|補間|보간|Interpolación|Interpolation|Interpolation|Interpolação|Интерполяция
linear 线性|線性|Linear|リニア|선형|Lineal|Linéaire|Linear|Linear|Линейная
smooth 缓入缓出|緩入緩出|Ease in / out|イーズイン・アウト|부드럽게|Suavizar|Lissage|Sanft|Suave|Плавная
hold 保持|保持|Hold|停止|유지|Mantener|Maintien|Halten|Reter|Удержание
clip 片段|片段|Clip|クリップ|클립|Clip|Plan|Clip|Clipe|Клип
duration 持续时间|持續時間|Duration|デュレーション|지속 시간|Duración|Durée|Dauer|Duração|Длительность
speed 速度|速度|Speed|速度|속도|Velocidad|Vitesse|Tempo|Velocidade|Скорость
reverse 倒放|倒放|Reverse|逆再生|역재생|Invertir|Inverser|Rückwärts|Inverter|Реверс
crop 裁剪|裁切|Crop|クロップ|자르기|Recortar|Recadrage|Zuschneiden|Cortar|Обрезка
mask 蒙版|遮色片|Mask|マスク|마스크|Máscara|Masque|Maske|Máscara|Маска
circle 椭圆|橢圓|Ellipse|楕円|타원|Elipse|Ellipse|Ellipse|Elipse|Эллипс
rect 矩形|矩形|Rectangle|長方形|사각형|Rectángulo|Rectangle|Rechteck|Retângulo|Прямоугольник
none 无|無|None|なし|없음|Ninguno|Aucun|Keine|Nenhum|Нет
flipX 水平翻转|水平翻轉|Flip horizontal|左右反転|가로 뒤집기|Voltear horizontal|Miroir horizontal|Horizontal spiegeln|Espelhar horizontal|По горизонтали
flipY 垂直翻转|垂直翻轉|Flip vertical|上下反転|세로 뒤집기|Voltear vertical|Miroir vertical|Vertikal spiegeln|Espelhar vertical|По вертикали
left 左|左|Left|左|왼쪽|Izquierda|Gauche|Links|Esquerda|Слева
right 右|右|Right|右|오른쪽|Derecha|Droite|Rechts|Direita|Справа
top 上|上|Top|上|위|Arriba|Haut|Oben|Acima|Сверху
bottom 下|下|Bottom|下|아래|Abajo|Bas|Unten|Abaixo|Снизу
brightness 亮度|亮度|Brightness|明るさ|밝기|Brillo|Luminosité|Helligkeit|Brilho|Яркость
contrast 对比度|對比度|Contrast|コントラスト|대비|Contraste|Contraste|Kontrast|Contraste|Контраст
saturation 饱和度|飽和度|Saturation|彩度|채도|Saturación|Saturation|Sättigung|Saturação|Насыщенность
hue 色相|色相|Hue|色相|색조|Tono|Teinte|Farbton|Matiz|Тон
blur 高斯模糊|高斯模糊|Gaussian blur|ガウスぼかし|가우시안 흐림|Desenfoque gaussiano|Flou gaussien|Gauß-Weichzeichner|Desfoque gaussiano|Размытие
sepia 复古|復古|Sepia|セピア|세피아|Sepia|Sépia|Sepia|Sépia|Сепия
vivid 鲜明|鮮明|Vivid|鮮やか|선명|Intenso|Vif|Lebhaft|Vívido|Яркий
monoFX 黑白|黑白|B&W|白黒|흑백|Blanco y negro|Noir et blanc|Schwarzweiß|Preto e branco|Монохром
cinema 电影|電影|Cinema|シネマ|시네마|Cine|Cinéma|Kino|Cinema|Кино
fadeIn 淡入|淡入|Fade in|フェードイン|페이드 인|Fundido de entrada|Fondu entrant|Einblenden|Entrada suave|Нарастание
fadeOut 淡出|淡出|Fade out|フェードアウト|페이드 아웃|Fundido de salida|Fondu sortant|Ausblenden|Saída suave|Затухание
pushIn 推近|推近|Push in|ズームイン|줌 인|Acercar|Zoom avant|Heranzoomen|Aproximar|Приближение
slide 滑入|滑入|Slide in|スライドイン|밀어넣기|Deslizar|Glisser|Einschieben|Deslizar|Сдвиг
spin 旋转入场|旋轉入場|Spin in|回転登場|회전 등장|Giro|Tourbillon|Eindrehen|Girar|Вращение
wipe 擦除|擦拭|Wipe|ワイプ|닦아내기|Barrido|Balayage|Wischen|Varredura|Шторка
typewriter 打字机|打字機|Typewriter|タイプライター|타자기|Máquina de escribir|Machine à écrire|Schreibmaschine|Máquina de escrever|Печать
font 字体|字型|Font|フォント|글꼴|Fuente|Police|Schrift|Fonte|Шрифт
size 字号|字級|Font size|サイズ|글자 크기|Tamaño|Corps|Schriftgröße|Tamanho|Кегль
fill 填充|填色|Fill|塗り|채우기|Relleno|Remplissage|Füllung|Preencher|Заливка
shadow 投影|陰影|Shadow|シャドウ|그림자|Sombra|Ombre|Schatten|Sombra|Тень
stroke 描边|描邊|Stroke|境界線|테두리|Contorno|Contour|Kontur|Contorno|Обводка
subtitle 字幕|字幕|Captions|字幕|자막|Subtítulos|Sous-titres|Untertitel|Legendas|Субтитры
bold 粗体|粗體|Bold|太字|굵게|Negrita|Gras|Fett|Negrito|Жирный
width 宽度|寬度|Width|幅|너비|Ancho|Largeur|Breite|Largura|Ширина
height 高度|高度|Height|高さ|높이|Alto|Hauteur|Höhe|Altura|Высота
gain 音量|音量|Volume|音量|볼륨|Volumen|Volume|Lautstärke|Volume|Громкость
pan 声像|聲像|Pan|パン|팬|Panorama|Panoramique|Panorama|Panorama|Панорама
pitch 音高|音高|Pitch|ピッチ|음높이|Tono|Hauteur|Tonhöhe|Tom|Высота тона
eq 均衡器|等化器|Equalizer|イコライザー|이퀄라이저|Ecualizador|Égaliseur|Equalizer|Equalizador|Эквалайзер
bass 低频|低頻|Bass|低域|저음|Graves|Graves|Bässe|Graves|Низкие
mid 中频|中頻|Mid|中域|중음|Medios|Médiums|Mitten|Médios|Средние
treble 高频|高頻|Treble|高域|고음|Agudos|Aigus|Höhen|Agudos|Высокие
hp 高通|高通|High-pass|ハイパス|고역 통과|Paso alto|Passe-haut|Hochpass|Passa-altas|ФВЧ
lp 低通|低通|Low-pass|ローパス|저역 통과|Paso bajo|Passe-bas|Tiefpass|Passa-baixas|ФНЧ
denoise 降噪|降噪|Noise reduction|ノイズ除去|노이즈 감소|Reducción de ruido|Réduction du bruit|Entrauschen|Redução de ruído|Шумоподавление
dynamic 动态处理|動態處理|Dynamics|ダイナミクス|다이내믹|Dinámica|Dynamique|Dynamik|Dinâmica|Динамика
gate 噪声门|雜訊閘|Noise gate|ノイズゲート|노이즈 게이트|Puerta de ruido|Porte de bruit|Noise-Gate|Porta de ruído|Гейт
comp 压缩阈值|壓縮閾值|Compressor threshold|圧縮しきい値|압축 임계값|Umbral de compresión|Seuil de compression|Kompressorschwelle|Limiar de compressão|Порог компрессора
ratio 压缩比|壓縮比|Ratio|レシオ|비율|Relación|Ratio|Verhältnis|Razão|Коэффициент
norm 响度标准化|響度標準化|Loudness normalization|ラウドネス正規化|음량 정규화|Normalizar sonoridad|Normaliser le volume|Lautheit anpassen|Normalizar volume|Нормализация
echo 回声|回聲|Echo|エコー|에코|Eco|Écho|Echo|Eco|Эхо
delay 延迟|延遲|Delay|遅延|지연|Retardo|Délai|Verzögerung|Atraso|Задержка
voice 人声增强|人聲增強|Enhance speech|音声強調|음성 향상|Mejorar voz|Améliorer la voix|Stimme verbessern|Realçar voz|Улучшить речь
general 常规|一般|General|一般|일반|General|Général|Allgemein|Geral|Общие
language 界面语言|介面語言|Language|言語|언어|Idioma|Langue|Sprache|Idioma|Язык
interface 界面|介面|Interface|インターフェイス|인터페이스|Interfaz|Interface|Oberfläche|Interface|Интерфейс
accent 强调色|強調色|Accent color|アクセントカラー|강조 색상|Color de énfasis|Couleur d’accent|Akzentfarbe|Cor de destaque|Цвет акцента
fontSize 界面字号|介面字級|UI font size|UI 文字サイズ|UI 글꼴 크기|Tamaño de interfaz|Taille du texte|UI-Schriftgröße|Tamanho da fonte|Размер шрифта
layout 重置面板布局|重設面板配置|Reset panels|パネルをリセット|패널 초기화|Restablecer paneles|Réinitialiser les panneaux|Bedienfelder zurücksetzen|Redefinir painéis|Сброс панелей
history 撤销次数|復原次數|Undo levels|取り消し回数|실행 취소 횟수|Niveles de deshacer|Niveaux d’annulation|Rückgängig-Schritte|Níveis de desfazer|Число отмен
auto 自动保存|自動儲存|Auto save|自動保存|자동 저장|Guardado automático|Sauvegarde auto|Automatisch speichern|Salvamento automático|Автосохранение
interval 修改后延迟|修改後延遲|Delay after edits|変更後の遅延|편집 후 지연|Demora tras editar|Délai après modification|Verzögerung nach Änderung|Atraso após editar|Задержка после правки
sequence 序列设置|序列設定|Sequence settings|シーケンス設定|시퀀스 설정|Ajustes de secuencia|Réglages de séquence|Sequenzeinstellungen|Configurar sequência|Настройки секвенции
resolution 分辨率|解析度|Resolution|解像度|해상도|Resolución|Résolution|Auflösung|Resolução|Разрешение
fps 帧速率|影格速率|Frame rate|フレームレート|프레임 속도|Fotogramas por segundo|Cadence|Bildrate|Taxa de quadros|Частота кадров
bg 背景色|背景色|Background|背景色|배경색|Fondo|Arrière-plan|Hintergrund|Fundo|Фон
playback 播放|播放|Playback|再生|재생|Reproducción|Lecture|Wiedergabe|Reprodução|Воспроизведение
quality 预览分辨率|預覽解析度|Preview resolution|プレビュー解像度|미리 보기 해상도|Resolución de vista previa|Résolution d’aperçu|Vorschauauflösung|Resolução de prévia|Разрешение просмотра
guides 安全边距|安全邊界|Safe margins|セーフマージン|안전 영역|Márgenes seguros|Marges admissibles|Sichere Ränder|Margens seguras|Безопасные поля
thirds 三分网格|三分格線|Rule of thirds|三分割グリッド|삼분할 격자|Regla de tercios|Règle des tiers|Drittelraster|Regra dos terços|Сетка третей
follow 跟随播放头滚动|跟隨播放頭捲動|Follow playhead|再生ヘッドに追従|재생 헤드 따라가기|Seguir cabezal|Suivre la tête de lecture|Abspielkopf folgen|Seguir reprodução|Следовать за курсором
still 静态素材默认时长|靜態素材預設長度|Still image duration|静止画の長さ|정지 이미지 길이|Duración de imagen|Durée des images|Standbilddauer|Duração da imagem|Длительность фото
snapPx 吸附距离|吸附距離|Snap distance|スナップ距離|자석 거리|Distancia de ajuste|Distance de magnétisme|Fangabstand|Distância de encaixe|Радиус привязки
trackH 轨道高度|軌道高度|Track height|トラックの高さ|트랙 높이|Alto de pista|Hauteur de piste|Spurhöhe|Altura da faixa|Высота дорожки
thumb 缩略图|縮圖|Thumbnails|サムネイル|썸네일|Miniaturas|Vignettes|Miniaturen|Miniaturas|Миниатюры
rate 采样率|取樣率|Sample rate|サンプルレート|샘플 속도|Frecuencia de muestreo|Fréquence d’échantillonnage|Abtastrate|Taxa de amostragem|Частота дискретизации
mono 单声道|單聲道|Mono|モノラル|모노|Mono|Mono|Mono|Mono|Моно
limit 主输出限幅器|主輸出限制器|Master limiter|マスターリミッター|마스터 리미터|Limitador maestro|Limiteur principal|Master-Limiter|Limitador mestre|Мастер-лимитер
monitor 监听音量|監聽音量|Monitor level|モニター音量|모니터 볼륨|Volumen de escucha|Volume d’écoute|Abhörlautstärke|Volume de monitoração|Уровень мониторинга
fft 频谱采样点数|頻譜取樣點數|FFT size|FFT サイズ|FFT 크기|Tamaño FFT|Taille FFT|FFT-Größe|Tamanho FFT|Размер БПФ
cache 媒体缓存|媒體快取|Media cache|メディアキャッシュ|미디어 캐시|Caché de medios|Cache média|Mediencache|Cache de mídia|Кэш медиа
clean 清理缓存|清除快取|Clear cache|キャッシュを削除|캐시 지우기|Borrar caché|Vider le cache|Cache leeren|Limpar cache|Очистить кэш
folder 打开文件夹|開啟資料夾|Open folder|フォルダーを開く|폴더 열기|Abrir carpeta|Ouvrir le dossier|Ordner öffnen|Abrir pasta|Открыть папку
keys 键盘快捷键|鍵盤快速鍵|Keyboard shortcuts|ショートカット|키보드 단축키|Atajos de teclado|Raccourcis clavier|Tastenkürzel|Atalhos de teclado|Горячие клавиши
format 格式|格式|Format|形式|형식|Formato|Format|Format|Formato|Формат
bitrate 音频比特率|音訊位元率|Audio bitrate|音声ビットレート|오디오 비트 전송률|Tasa de bits de audio|Débit audio|Audio-Bitrate|Taxa de bits de áudio|Битрейт аудио
preset 编码速度|編碼速度|Encoder preset|エンコード速度|인코더 프리셋|Velocidad de codificación|Vitesse d’encodage|Kodiertempo|Velocidade de codificação|Скорость кодирования
crf 恒定质量（越低越清晰）|固定品質（越低越清晰）|CRF (lower is better)|CRF（低いほど高画質）|CRF (낮을수록 고화질)|CRF (menor es mejor)|CRF (plus bas = mieux)|CRF (kleiner = besser)|CRF (menor é melhor)|CRF (меньше — лучше)
range 仅入点到出点|僅入點至出點|In to out only|インからアウトのみ|시작점부터 종료점까지|Solo entrada a salida|Entre points uniquement|Nur In bis Out|Apenas entre marcas|Только выделение
cancel 取消|取消|Cancel|キャンセル|취소|Cancelar|Annuler|Abbrechen|Cancelar|Отмена
reset 重置|重設|Reset|リセット|초기화|Restablecer|Réinitialiser|Zurücksetzen|Redefinir|Сброс
apply 应用|套用|Apply|適用|적용|Aplicar|Appliquer|Anwenden|Aplicar|Применить
ok 确定|確定|OK|決定|확인|Aceptar|OK|OK|OK|ОК
name 项目名称|專案名稱|Project name|プロジェクト名|프로젝트 이름|Nombre del proyecto|Nom du projet|Projektname|Nome do projeto|Имя проекта
untitled 未命名|未命名|Untitled|無題|제목 없음|Sin título|Sans titre|Unbenannt|Sem título|Без названия
empty 请选择时间线中的片段|請選取時間軸中的片段|Select a clip in the timeline|クリップを選択|타임라인에서 클립 선택|Selecciona un clip|Sélectionnez un plan|Clip auswählen|Selecione um clipe|Выберите клип
working 正在处理|處理中|Processing|処理中|처리 중|Procesando|Traitement|Verarbeitung|Processando|Обработка
done 已保存|已儲存|Saved|保存済み|저장됨|Guardado|Enregistré|Gespeichert|Salvo|Сохранено
error 操作失败|操作失敗|Operation failed|処理に失敗しました|작업 실패|Error|Échec|Fehler|Erro|Ошибка
silent 所选区间没有可用音频|所選範圍沒有可用音訊|No audio in range|範囲に音声がありません|구간에 오디오 없음|Sin audio en el rango|Aucun son dans la plage|Kein Ton im Bereich|Sem áudio no intervalo|В диапазоне нет звука
replace 当前自动保存将被替换，继续吗？|目前的自動儲存將被取代，繼續嗎？|Replace the current autosave?|自動保存を上書きしますか？|자동 저장을 바꿀까요?|¿Reemplazar el guardado automático?|Remplacer la sauvegarde auto ?|Automatische Sicherung ersetzen?|Substituir o salvamento automático?|Заменить автосохранение?
change 工程已修改|專案已修改|Modified|変更済み|수정됨|Modificado|Modifié|Geändert|Modificado|Изменено
source 源监视器|來源監看器|Source|ソース|소스|Origen|Source|Quelle|Origem|Источник
remove 移出项目|移出專案|Remove from project|プロジェクトから削除|프로젝트에서 제거|Quitar del proyecto|Retirer du projet|Aus Projekt entfernen|Remover do projeto|Убрать из проекта
used 素材正在使用|素材使用中|Media in use|使用中の素材|사용 중인 미디어|Medio en uso|Média utilisé|Medium in Gebrauch|Mídia em uso|Медиа используется
transition 转场|轉場|Transitions|トランジション|전환|Transiciones|Transitions|Übergänge|Transições|Переходы
dissolve 交叉溶解|交叉溶解|Cross dissolve|クロスディゾルブ|교차 디졸브|Disolución cruzada|Fondu enchaîné|Kreuzblende|Dissolução cruzada|Наплыв
stop 停止|停止|Stop|停止|정지|Detener|Arrêter|Stopp|Parar|Стоп
noPrev 需要同轨前一片段|需要同軌前一片段|Previous clip on same track required|同じトラックに前のクリップが必要です|같은 트랙에 이전 클립 필요|Se necesita un clip anterior|Plan précédent requis|Vorheriger Clip erforderlich|É necessário um clipe anterior|Нужен предыдущий клип
autoHint 导入时会复制素材到本机工程库。清理缓存不会删除素材。|匯入時會複製素材至本機。清除快取不會刪除素材。|Imported media is copied locally. Clearing the cache keeps your media.|素材はローカルにコピーされ、キャッシュ削除後も残ります。|가져온 미디어는 로컬에 복사되며 캐시를 지워도 유지됩니다.|Los medios se copian localmente y se conservan al borrar la caché.|Les médias sont copiés localement et conservés après nettoyage.|Medien werden lokal kopiert und bleiben beim Leeren erhalten.|A mídia é copiada localmente e mantida ao limpar o cache.|Медиа копируются локально и сохраняются при очистке кэша.
previewMix 准备混音|準備混音|Preparing mix|ミックスを準備中|믹스 준비 중|Preparando mezcla|Préparation du mixage|Mix wird vorbereitet|Preparando mixagem|Подготовка звука`
    .split('\n')
    .map((l) => [l.split(' ')[0], l.slice(l.indexOf(' ') + 1).split('|')]),
)
let index = 0
export function setLang(i) {
  index = +i
  document.documentElement.lang = codes[i]
}
export const t = (k) => dict[k]?.[index] ?? k
