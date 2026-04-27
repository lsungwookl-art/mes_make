import React, { useState } from 'react';
import { DEFECT_TYPES } from '../../types';
import type { DefectType } from '../../types';
import { defectApi } from '../../api/defects';
import './DefectInput.css';

interface Props {
  orderId: number;
  onSaved?: () => void;
}

const DefectInput: React.FC<Props> = ({ orderId, onSaved }) => {
  const [selectedType, setSelectedType] = useState<DefectType | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const handlePad = (key: string) => {
    if (key === 'C') { setInputValue(''); return; }
    if (key === '⌫') { setInputValue((v) => v.slice(0, -1)); return; }
    if (inputValue.length >= 5) return;
    if (key === '0' && inputValue === '') return;
    setInputValue((v) => v + key);
  };

  const handleSave = async () => {
    if (!selectedType) { alert('불량 유형을 선택하세요.'); return; }
    const qty = parseInt(inputValue, 10);
    if (!qty || qty <= 0) { alert('불량 수량을 입력하세요.'); return; }

    setSaving(true);
    try {
      await defectApi.save({ orderId, defectType: selectedType, defectQty: qty });
      setSavedMsg(`✅ ${selectedType} ${qty}건 저장`);
      setInputValue('');
      setSelectedType(null);
      setTimeout(() => setSavedMsg(''), 2500);
      if (onSaved) onSaved();
    } catch {
      alert('저장 실패. 다시 시도해주세요.');
    } finally {
      setSaving(false);
    }
  };

  const PAD = ['7','8','9','4','5','6','1','2','3','C','0','⌫'];

  return (
    <div className="defect-input">
      <div className="defect-input-title">불량 입력</div>

      {/* 유형 선택 */}
      <div className="defect-types">
        {DEFECT_TYPES.map((t) => (
          <button
            key={t}
            className={`defect-type-btn ${selectedType === t ? 'selected' : ''}`}
            onClick={() => setSelectedType(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* 숫자 디스플레이 */}
      <div className="defect-display">
        <span className="defect-display-type">{selectedType || '유형 선택'}</span>
        <span className="defect-display-num">{inputValue || '0'}</span>
        <span className="defect-display-unit">건</span>
      </div>

      {/* 숫자 패드 */}
      <div className="numpad">
        {PAD.map((k) => (
          <button
            key={k}
            className={`numpad-key ${k === 'C' ? 'key-clear' : ''} ${k === '⌫' ? 'key-del' : ''}`}
            onClick={() => handlePad(k)}
          >
            {k}
          </button>
        ))}
      </div>

      {/* 저장 버튼 */}
      <button className="defect-save-btn" onClick={handleSave} disabled={saving}>
        {saving ? '저장 중...' : '저장'}
      </button>

      {savedMsg && <div className="defect-saved-msg">{savedMsg}</div>}
    </div>
  );
};

export default DefectInput;
