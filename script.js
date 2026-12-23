(function () {
    'use strict';

    var root = document.documentElement;

    /* ------------------------------------------------------------
       Theme
       ------------------------------------------------------------ */

    var themeToggleButtons = document.querySelectorAll('.theme-toggle');
    var themeMeta = document.querySelector('meta[name="theme-color"]');

    function syncThemeControls() {
        var isLight = root.dataset.theme === 'light';
        themeToggleButtons.forEach(function (button) {
            button.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
            button.setAttribute('aria-pressed', isLight ? 'true' : 'false');
        });
        if (themeMeta) {
            themeMeta.setAttribute('content', isLight ? '#f5f5f2' : '#0a0a0c');
        }
    }

    themeToggleButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
            try {
                localStorage.setItem('vc-theme', root.dataset.theme);
            } catch (error) {
                /* Storage can be unavailable; theme still applies for this page. */
            }
            syncThemeControls();
        });
    });

    syncThemeControls();

    /* ------------------------------------------------------------
       Scroll reveal
       ------------------------------------------------------------ */

    var revealElements = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

    function showAllReveals() {
        revealElements.forEach(function (element) {
            element.classList.add('is-visible');
        });
    }

    if (revealElements.length) {
        if ('IntersectionObserver' in window) {
            var revealObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        revealObserver.unobserve(entry.target);
                    }
                });
            }, { rootMargin: '0px 0px -40px 0px', threshold: 0.04 });

            revealElements.forEach(function (element) {
                revealObserver.observe(element);
            });

            window.setTimeout(showAllReveals, 2200);
        } else {
            showAllReveals();
        }
    }

    /* ------------------------------------------------------------
       Copy to clipboard
       ------------------------------------------------------------ */

    document.querySelectorAll('[data-copy]').forEach(function (button) {
        button.addEventListener('click', function () {
            var value = button.getAttribute('data-copy');
            var label = button.querySelector('span');
            var originalLabel = label ? label.textContent : '';

            function confirmCopy() {
                button.classList.add('is-copied');
                if (label) {
                    label.textContent = 'Copied';
                }
                window.clearTimeout(button._copyTimer);
                button._copyTimer = window.setTimeout(function () {
                    button.classList.remove('is-copied');
                    if (label) {
                        label.textContent = originalLabel;
                    }
                }, 1800);
            }

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(value).then(confirmCopy).catch(function () {
                    fallbackCopy(value, confirmCopy);
                });
            } else {
                fallbackCopy(value, confirmCopy);
            }
        });
    });

    function fallbackCopy(value, onSuccess) {
        var field = document.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        try {
            document.execCommand('copy');
            onSuccess();
        } catch (error) {
            /* Nothing else to fall back to. */
        }
        document.body.removeChild(field);
    }

    /* ------------------------------------------------------------
       Project inspector
       ------------------------------------------------------------ */

    var projectTabs = Array.prototype.slice.call(document.querySelectorAll('.project-tab'));
    var projectPanes = Array.prototype.slice.call(document.querySelectorAll('.project-pane'));

    if (projectTabs.length && projectPanes.length) {
        var activateProject = function (projectId, updateUrl) {
            var selectedTab = projectTabs.filter(function (tab) {
                return tab.getAttribute('data-project') === projectId;
            })[0] || projectTabs[0];

            var paneId = selectedTab.getAttribute('aria-controls');

            projectTabs.forEach(function (tab) {
                var isSelected = tab === selectedTab;
                tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                tab.tabIndex = isSelected ? 0 : -1;
            });

            projectPanes.forEach(function (pane) {
                pane.hidden = pane.id !== paneId;
            });

            if (updateUrl && window.history.replaceState) {
                try {
                    var url = new URL(window.location.href);
                    if (selectedTab.getAttribute('data-project') === 'citizen-platform') {
                        url.searchParams.delete('project');
                    } else {
                        url.searchParams.set('project', selectedTab.getAttribute('data-project'));
                    }
                    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
                } catch (error) {
                    /* file:// and similar origins may disallow URL updates; tabs still work. */
                }
            }
        };

        projectTabs.forEach(function (tab, index) {
            tab.addEventListener('click', function () {
                activateProject(tab.getAttribute('data-project'), true);
            });

            tab.addEventListener('keydown', function (event) {
                if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].indexOf(event.key) === -1) {
                    return;
                }

                event.preventDefault();
                var nextIndex = index;

                if (event.key === 'Home') {
                    nextIndex = 0;
                } else if (event.key === 'End') {
                    nextIndex = projectTabs.length - 1;
                } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                    nextIndex = (index + 1) % projectTabs.length;
                } else {
                    nextIndex = (index - 1 + projectTabs.length) % projectTabs.length;
                }

                projectTabs[nextIndex].focus();
                activateProject(projectTabs[nextIndex].getAttribute('data-project'), true);
            });
        });

        var initialProject = new URLSearchParams(window.location.search).get('project');
        activateProject(initialProject || 'citizen-platform', false);
    }

    /* ------------------------------------------------------------
       Search palette (home page only)
       ------------------------------------------------------------ */

    var searchDialog = document.getElementById('search-dialog');

    if (searchDialog) {
        var searchOpenButton = document.getElementById('search-open');
        var searchCloseButton = document.getElementById('search-close');
        var searchInput = document.getElementById('search-input');
        var searchResults = document.getElementById('search-results');
        var searchStatus = document.getElementById('search-status');
        var searchShortcut = searchOpenButton ? searchOpenButton.querySelector('.kbd') : null;
        var activeIndex = -1;
        var currentResults = [];

        if (searchShortcut && /Mac|iPhone|iPad/.test(navigator.platform)) {
            searchShortcut.textContent = '\u2318 K';
        }

        var searchIcons = {
            page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h9l5 5v11H5z"/><path d="M14 4v5h5"/></svg>',
            project: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
            role: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5"/></svg>',
            skill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2.5 5.5 13h5.2L11 21.5 18.5 11h-5.2z"/></svg>'
        };

        var searchIndex = [
            { group: 'Pages', type: 'page', title: 'About', meta: 'Background, principles, and education', href: 'about.html', keywords: 'vince bio portrait principles education interests' },
            { group: 'Pages', type: 'page', title: 'Projects', meta: 'Selected builds and architecture', href: 'projects.html', keywords: 'work portfolio builds architecture gallery' },
            { group: 'Pages', type: 'page', title: 'Experience', meta: 'Synacy roles, internship, and education', href: 'experience.html', keywords: 'career synacy trainee intern work history' },
            { group: 'Pages', type: 'page', title: 'Skills', meta: 'Toolbox, awards, and evidence', href: 'skills.html', keywords: 'technologies stack awards wins icpep festbot' },
            { group: 'Pages', type: 'page', title: 'Contact', meta: 'Email, GitHub, résumé, and availability', href: 'contact.html', keywords: 'email github resume linkedin location availability timezone faq' },

            { group: 'Projects', type: 'project', title: 'Unified Digital Citizen Platform', meta: 'Full-stack · Angular, Ionic, Spring Boot, PostgreSQL', href: 'projects.html?project=citizen-platform', keywords: 'citizen services mobile web angular ionic spring boot postgresql rest api lead full-stack' },
            { group: 'Projects', type: 'project', title: 'Solar-Powered Automatic Fish Feeder', meta: 'IoT · ESP32, Android, Firebase', href: 'projects.html?project=fish-feeder', keywords: 'fish feeder esp32 android firebase iot sensors solar push fcm firmware' },
            { group: 'Projects', type: 'project', title: 'Digital Signal Processing Trainer', meta: 'Embedded · Raspberry Pi, Python, PyQt5, NumPy', href: 'projects.html?project=dsp-trainer', keywords: 'dsp signal processing raspberry pi python pyqt5 numpy matplotlib embedded waveform' },

            { group: 'Experience', type: 'role', title: 'Associate Software Engineer · Synacy', meta: 'Sep 2025 – Mar 2026 · Java, Spring Boot, REST APIs', href: 'experience.html', keywords: 'synacy associate java 11 21 spring boot 2 3 email sender invoice snapshot database rest api cebu' },
            { group: 'Experience', type: 'role', title: 'Software Engineer Trainee · Synacy', meta: 'Jul 2025 – Aug 2025 · Graduate program', href: 'experience.html', keywords: 'synacy trainee graduate program leave management angular postgresql training cebu' },
            { group: 'Experience', type: 'role', title: 'Web Developer Intern · SKSU', meta: 'Jun 2023 – Aug 2023 · CodeIgniter', href: 'experience.html', keywords: 'sultan kudarat state university internship ched region xii codeigniter refactoring debugging' },

            { group: 'Skills', type: 'skill', title: 'Java, Spring Boot & REST APIs', meta: 'Backend · used at Synacy', href: 'skills.html', keywords: 'java spring boot rest api backend spock testing database' },
            { group: 'Skills', type: 'skill', title: 'Angular, Ionic & TypeScript', meta: 'Full-stack · Citizen Platform and Synacy training', href: 'skills.html', keywords: 'angular ionic typescript frontend mobile web' },
            { group: 'Skills', type: 'skill', title: 'Python, NumPy & PyQt5', meta: 'Embedded · DSP Trainer', href: 'skills.html', keywords: 'python numpy pyqt5 matplotlib signal processing dsp' },
            { group: 'Skills', type: 'skill', title: 'ESP32, Arduino & Firebase', meta: 'IoT · Fish Feeder', href: 'skills.html', keywords: 'esp32 arduino firebase iot fcm android sensors' },
            { group: 'Skills', type: 'skill', title: 'PostgreSQL, MySQL & database design', meta: 'Data · Synacy and Citizen Platform', href: 'skills.html', keywords: 'postgresql mysql sql database design schema' },
            { group: 'Skills', type: 'skill', title: 'Docker, Linux, Git & GitHub', meta: 'Platforms and tooling', href: 'skills.html', keywords: 'docker linux git github devops tools' },
            { group: 'Skills', type: 'skill', title: 'Awards & recognitions', meta: 'ICpEP programming and FestBot sumobot', href: 'skills.html', keywords: 'award icpep festbot sumobot java robotics 1st 2nd 3rd podium' }
        ];

        function updateActiveResult() {
            currentResults.forEach(function (result, index) {
                result.classList.toggle('is-active', index === activeIndex);
            });
            if (activeIndex >= 0 && currentResults[activeIndex]) {
                currentResults[activeIndex].scrollIntoView({ block: 'nearest' });
            }
        }

        function renderSearch(query) {
            var normalized = query.trim().toLowerCase();
            var matches = searchIndex.filter(function (item) {
                if (!normalized) {
                    return item.group === 'Pages' || item.group === 'Projects';
                }
                return (item.title + ' ' + item.meta + ' ' + item.keywords).toLowerCase().indexOf(normalized) !== -1;
            });

            searchResults.innerHTML = '';
            currentResults = [];
            activeIndex = matches.length ? 0 : -1;

            if (searchStatus) {
                searchStatus.textContent = matches.length + (matches.length === 1 ? ' result' : ' results');
            }

            if (!matches.length) {
                var empty = document.createElement('div');
                empty.className = 'search-empty';
                empty.textContent = 'No matches. Try “Java”, “IoT”, or “Synacy”.';
                searchResults.appendChild(empty);
                return;
            }

            var groups = ['Pages', 'Projects', 'Experience', 'Skills'];

            groups.forEach(function (group) {
                var groupMatches = matches.filter(function (item) {
                    return item.group === group;
                });

                if (!groupMatches.length) {
                    return;
                }

                var label = document.createElement('p');
                label.className = 'search-group-label';
                label.textContent = group;
                searchResults.appendChild(label);

                groupMatches.forEach(function (item) {
                    var link = document.createElement('a');
                    link.className = 'search-result';
                    link.href = item.href;
                    link.innerHTML = '<span class="hit-icon">' + searchIcons[item.type] + '</span>' +
                        '<span class="hit-text"><span class="hit-title"></span><span class="hit-meta"></span></span>' +
                        '<span class="hit-arrow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12h15"/><path d="m13.5 6 6 6-6 6"/></svg></span>';
                    link.querySelector('.hit-title').textContent = item.title;
                    link.querySelector('.hit-meta').textContent = item.meta;
                    link.addEventListener('mouseenter', function () {
                        activeIndex = currentResults.indexOf(link);
                        updateActiveResult();
                    });
                    searchResults.appendChild(link);
                    currentResults.push(link);
                });
            });

            updateActiveResult();
        }

        function openSearch() {
            if (typeof searchDialog.showModal === 'function') {
                if (!searchDialog.open) {
                    searchDialog.showModal();
                }
            } else {
                searchDialog.setAttribute('open', '');
            }
            document.body.classList.add('search-open');
            searchOpenButton.setAttribute('aria-expanded', 'true');
            searchInput.value = '';
            renderSearch('');
            window.setTimeout(function () {
                searchInput.focus();
            }, 30);
        }

        function closeSearch() {
            if (typeof searchDialog.close === 'function') {
                searchDialog.close();
            } else {
                searchDialog.removeAttribute('open');
                document.body.classList.remove('search-open');
                searchOpenButton.setAttribute('aria-expanded', 'false');
                searchOpenButton.focus();
            }
        }

        searchOpenButton.addEventListener('click', openSearch);
        searchCloseButton.addEventListener('click', closeSearch);

        searchDialog.addEventListener('close', function () {
            document.body.classList.remove('search-open');
            searchOpenButton.setAttribute('aria-expanded', 'false');
            searchOpenButton.focus();
        });

        searchDialog.addEventListener('click', function (event) {
            if (event.target !== searchDialog) {
                return;
            }

            var rect = searchDialog.getBoundingClientRect();
            var inside = event.clientX >= rect.left && event.clientX <= rect.right &&
                event.clientY >= rect.top && event.clientY <= rect.bottom;

            if (!inside) {
                closeSearch();
            }
        });

        searchInput.addEventListener('input', function () {
            renderSearch(searchInput.value);
        });

        searchInput.addEventListener('keydown', function (event) {
            if (!currentResults.length) {
                return;
            }

            if (event.key === 'ArrowDown') {
                event.preventDefault();
                activeIndex = (activeIndex + 1) % currentResults.length;
                updateActiveResult();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length;
                updateActiveResult();
            } else if (event.key === 'Enter') {
                event.preventDefault();
                if (currentResults[activeIndex]) {
                    currentResults[activeIndex].click();
                }
            }
        });

        document.addEventListener('keydown', function (event) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                if (searchDialog.open) {
                    searchInput.focus();
                    searchInput.select();
                } else {
                    openSearch();
                }
            }
        });

        renderSearch('');
    }
})();
