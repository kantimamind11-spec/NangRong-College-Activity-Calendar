import { supabase } from './supabase.js';

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------
    // AUTH: สมัครสมาชิก / เข้าสู่ระบบ (สำหรับหน้า index.html)
    // -------------------------------
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const message = document.getElementById('message');
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');

    function showMessage(text, color = '#d33') {
        if (!message) return;
        message.textContent = text;
        message.style.color = color;
    }

    if (loginTab && registerTab && loginForm && registerForm) {
        loginTab.addEventListener('click', () => {
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
            loginTab.classList.add('active');
            registerTab.classList.remove('active');
            showMessage('');
        });

        registerTab.addEventListener('click', () => {
            registerForm.classList.remove('hidden');
            loginForm.classList.add('hidden');
            registerTab.classList.add('active');
            loginTab.classList.remove('active');
            showMessage('');
        });

        registerForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const studentId = document.getElementById('studentId').value.trim();
            const fullName = document.getElementById('fullName').value.trim();
            const department = document.getElementById('department').value.trim();
            const email = document.getElementById('registerEmail').value.trim();
            const password = document.getElementById('registerPassword').value;

            try {
                showMessage('กำลังสมัครสมาชิก...', '#2879d7');

                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            student_id: studentId,
                            full_name: fullName,
                            department
                        }
                    }
                });

                if (error) throw error;

                if (data.session) {
                    window.location.href = '/calendar.html';
                } else {
                    showMessage('สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชีก่อนเข้าสู่ระบบ', 'green');
                    registerForm.reset();
                }
            } catch (error) {
                showMessage(`สมัครสมาชิกไม่สำเร็จ: ${error.message}`);
            }
        });

        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;

            try {
                showMessage('กำลังเข้าสู่ระบบ...', '#2879d7');

                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;

                window.location.href = '/calendar.html';
            } catch (error) {
                showMessage(`เข้าสู่ระบบไม่สำเร็จ: ${error.message}`);
            }
        });
    }

    // -------------------------------
    // CALENDAR & DASHBOARD (สำหรับหน้า calendar.html)
    // -------------------------------
    const activityList = document.getElementById('activityList');
    if (activityList) {
        let activities = [];
        let currentUser = null;
        let isAdmin = false;

        function escapeHTML(value) {
            return String(value ?? '').replace(/[&<>"']/g, (char) => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            })[char]);
        }

        function formatDate(date) {
            return new Date(`${date}T12:00:00`).toLocaleDateString('th-TH', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        }

        async function checkLogin() {
            const { data, error } = await supabase.auth.getUser();

            if (error || !data.user) {
                window.location.replace('/');
                return null;
            }

            currentUser = data.user;
            return currentUser;
        }

        async function loadUserProfile() {
            const { data, error } = await supabase
                .from('profiles')
                .select('full_name, role')
                .eq('id', currentUser.id)
                .maybeSingle();

            if (error) {
                console.error('Profile error:', error.message);
                return;
            }

            const userNameEl = document.getElementById('userName');
            if (userNameEl) {
                userNameEl.textContent =
                    data?.full_name || currentUser.user_metadata?.full_name || currentUser.email;
            }

            isAdmin = data?.role === 'admin';

            if (isAdmin) {
                const adminSection = document.getElementById('adminSection');
                if (adminSection) adminSection.classList.remove('hidden');
            }
        }

        async function loadActivities() {
            try {
                const { data, error } = await supabase
                    .from('activities')
                    .select('*')
                    .order('activity_date', { ascending: true });

                if (error) throw error;

                activities = data || [];
                renderActivities(activities);
                updateSummary(activities);
            } catch (error) {
                activityList.innerHTML = `<p>ไม่สามารถโหลดข้อมูลกิจกรรมได้: ${escapeHTML(error.message)}</p>`;
            }
        }

        function renderActivities(items) {
            if (!activityList) return;

            if (items.length === 0) {
                activityList.innerHTML = '<p>ยังไม่มีกิจกรรมในระบบ</p>';
                return;
            }

            activityList.innerHTML = items.map((activity) => `
                <article class="activity-card">
                    <div class="activity-date">📅 ${escapeHTML(formatDate(activity.activity_date))}</div>
                    <h3>${escapeHTML(activity.activity_name)}</h3>
                    <p>📍 ${escapeHTML(activity.location)}</p>
                    <p class="description">${escapeHTML(activity.description)}</p>
                    ${isAdmin ? `
                        <div class="admin-buttons">
                            <button type="button" data-action="edit" data-id="${escapeHTML(activity.id)}">แก้ไข</button>
                            <button type="button" data-action="delete" data-id="${escapeHTML(activity.id)}">ลบ</button>
                        </div>
                    ` : ''}
                </article>
            `).join('');
        }

        function updateSummary(items) {
            const today = new Date().toLocaleDateString('en-CA');
            const totalEl = document.getElementById('totalActivities');
            const upcomingEl = document.getElementById('upcomingActivities');
            
            if (totalEl) totalEl.textContent = items.length;
            if (upcomingEl) {
                upcomingEl.textContent = items.filter((item) => item.activity_date >= today).length;
            }
        }

        const searchInput = document.getElementById('searchActivity');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                const keyword = searchInput.value.toLocaleLowerCase();
                const filtered = activities.filter((item) =>
                    item.activity_name.toLocaleLowerCase().includes(keyword) ||
                    (item.location || '').toLocaleLowerCase().includes(keyword)
                );
                renderActivities(filtered);
            });
        }

        activityList.addEventListener('click', async (event) => {
            const button = event.target.closest('button[data-action]');
            if (!button || !isAdmin) return;

            const { action, id } = button.dataset;
            if (action === 'edit') editActivity(id);
            if (action === 'delete') await deleteActivity(id);
        });

        const activityForm = document.getElementById('activityForm');
        if (activityForm) {
            activityForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                if (!isAdmin) return alert('คุณไม่มีสิทธิ์จัดการกิจกรรม');

                const id = document.getElementById('activityId').value;
                const activityData = {
                    activity_name: document.getElementById('activityName').value.trim(),
                    activity_date: document.getElementById('activityDate').value,
                    location: document.getElementById('activityLocation').value.trim(),
                    description: document.getElementById('activityDescription').value.trim()
                };

                try {
                    const result = id
                        ? await supabase.from('activities').update(activityData).eq('id', id)
                        : await supabase.from('activities').insert(activityData);

                    if (result.error) throw result.error;

                    alert(id ? 'แก้ไขกิจกรรมสำเร็จ' : 'เพิ่มกิจกรรมสำเร็จ');
                    activityForm.reset();
                    document.getElementById('activityId').value = '';
                    document.getElementById('cancelEdit').classList.add('hidden');
                    await loadActivities();
                } catch (error) {
                    alert(`บันทึกข้อมูลไม่สำเร็จ: ${error.message}`);
                }
            });
        }

        window.editActivity = function(id) {
            if (!isAdmin) return;
            const activity = activities.find((item) => String(item.id) === String(id));
            if (!activity) return;

            document.getElementById('activityId').value = activity.id;
            document.getElementById('activityName').value = activity.activity_name;
            document.getElementById('activityDate').value = activity.activity_date;
            document.getElementById('activityLocation').value = activity.location;
            document.getElementById('activityDescription').value = activity.description || '';
            document.getElementById('cancelEdit').classList.remove('hidden');
            document.getElementById('adminSection').scrollIntoView({ behavior: 'smooth' });
        }

        window.deleteActivity = async function(id) {
            if (!isAdmin || !confirm('คุณต้องการลบกิจกรรมนี้ใช่หรือไม่?')) return;

            const { error } = await supabase.from('activities').delete().eq('id', id);
            if (error) {
                alert(`ลบข้อมูลไม่สำเร็จ: ${error.message}`);
                return;
            }

            alert('ลบกิจกรรมสำเร็จ');
            await loadActivities();
        }

        const cancelEdit = document.getElementById('cancelEdit');
        if (cancelEdit) {
            cancelEdit.addEventListener('click', () => {
                activityForm.reset();
                document.getElementById('activityId').value = '';
                cancelEdit.classList.add('hidden');
            });
        }

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                const { error } = await supabase.auth.signOut();
                if (error) {
                    alert(`ออกจากระบบไม่สำเร็จ: ${error.message}`);
                    return;
                }
                window.location.replace('/');
            });
        }

        // รันตรวจสอบล็อกอิน
        (async () => {
            const user = await checkLogin();
            if (user) {
                await loadUserProfile();
                await loadActivities();
            }
        })();
    }
});