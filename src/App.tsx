import React, { useState, useEffect, useCallback, useRef } from 'react';

// --- スタイル定義 ---
const styles = {
  container: { padding: '40px', fontFamily: 'sans-serif', textAlign: 'center' } as React.CSSProperties,
  card: { marginBottom: '20px', padding: '30px', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#f9f9f9' } as React.CSSProperties,
  button: { padding: '12px 24px', fontSize: '16px', cursor: 'pointer', backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '6px' } as React.CSSProperties,
  secondaryButton: { padding: '12px 24px', fontSize: '16px', cursor: 'pointer', backgroundColor: '#ccc', color: '#333', border: 'none', borderRadius: '6px', marginLeft: '10px' } as React.CSSProperties,
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 } as React.CSSProperties,
  modalContent: { backgroundColor: '#fff', padding: '40px', borderRadius: '12px', maxWidth: '400px', width: '90%', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' } as React.CSSProperties,
};

const App = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // API多重リクエスト防止用
  const isFetching = useRef<boolean>(false);

  // --- バックエンドAPIを模した擬似関数 ---
  const fetchModalStatusFromApi = async (): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 800)); // ネットワーク遅延を再現
    const status = localStorage.getItem('backend_flag_simulation');
    return status === 'true';
  };

  // --- APIチェック実行ロジック ---
  const checkStatus = useCallback(async () => {
    if (isFetching.current || isModalOpen) return;

    isFetching.current = true;
    setIsLoading(true);

    try {
      console.log('APIリクエスト送信中... (ターゲットへのフォーカスを検知)'); 
      const shouldShow = await fetchModalStatusFromApi();
      if (shouldShow) {
        setIsModalOpen(true);
      }
    } catch (error) {
      console.error('API取得エラー:', error);
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [isModalOpen]);

  // --- イベントリスナー設定 ---
  useEffect(() => {
    const handleCheck = () => {
      // 1. タブが裏から表に来た時 (visibilitychange)
      // 2. ウィンドウがクリック等でアクティブになった時 (focus)
      if (document.visibilityState === 'visible') {
        checkStatus();
      }
    };

    // 複数のイベントを登録
    document.addEventListener('visibilitychange', handleCheck);
    window.addEventListener('focus', handleCheck);
    
    // ページロード時の初回チェック
    checkStatus();

    return () => {
      document.removeEventListener('visibilitychange', handleCheck);
      window.removeEventListener('focus', handleCheck);
    };
  }, [checkStatus]);

  // --- テスト用データ操作 ---
  const updateBackendData = (value: boolean) => {
    localStorage.setItem('backend_flag_simulation', String(value));
    alert(`サーバーフラグを ${value} にしました。`);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    localStorage.setItem('backend_flag_simulation', 'false'); // 確認済みに更新
  };

  return (
    <div style={styles.container}>
      <h1>タブの活性化チェック サンプルです</h1>
      
      <div style={styles.card}>
        <p><strong>Step 1:</strong> フラグをONにする</p>
        <button onClick={() => updateBackendData(true)} style={styles.button}>
          サーバーフラグ ON
        </button>
      </div>

      <div style={{ marginTop: '20px' }}>
        <p><strong>Step 2:</strong> 動作確認</p>
        <p style={{ fontSize: '0.9em', color: '#666' }}>
          ウィンドウを左右に並べ、別のアプリやウィンドウを触ってから、<br />
          <strong>この画面のどこかをクリック</strong>してみてください。
        </p>
        {isLoading && <p style={{ color: '#007bff' }}>⏳ 最新の状態をAPIで確認中...</p>}
      </div>

      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2>📩 通知</h2>
            <p>サーバーフラグ ONを検知しました。</p>
            <button onClick={closeModal} style={{ ...styles.button, width: '100%' }}>
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;